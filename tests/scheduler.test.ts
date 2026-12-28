import { describe, expect, it } from 'vitest';
import { IMPLICIT_HORIZON_DAYS, MemoryScheduler } from '../src/domain/scheduler';

const DAY = 86_400_000;
const t0 = new Date('2027-01-01T08:00:00Z');
const at = (days: number) => new Date(t0.getTime() + days * DAY);

describe('MemoryScheduler', () => {
  const s = new MemoryScheduler(0.9);

  it('wachsende Abstände bei „gut“', () => {
    let c = s.review(s.newCard(t0), 'good', t0);
    const gaps: number[] = [c.scheduledDays];
    let now = t0;
    for (let i = 0; i < 4; i++) {
      now = new Date(c.due);
      c = s.review(c, 'good', now);
      gaps.push(c.scheduledDays);
    }
    for (let i = 1; i < gaps.length; i++) expect(gaps[i]!).toBeGreaterThan(gaps[i - 1]!);
  });

  it('„vergessen“ zählt einen Lapsus und macht das Wort bald wieder fällig', () => {
    let c = s.review(s.newCard(t0), 'good', t0);
    c = s.review(c, 'good', new Date(c.due));
    const before = c.scheduledDays;
    c = s.review(c, 'again', new Date(c.due));
    expect(c.lapses).toBe(1);
    expect(c.scheduledDays).toBeLessThan(before);
  });

  it('Mitlernen wirkt nicht, wenn das Wort noch lange nicht fällig ist', () => {
    const c = s.review(s.newCard(t0), 'easy', t0);
    expect(c.scheduledDays).toBeGreaterThan(IMPLICIT_HORIZON_DAYS);
    expect(s.implicit(c, true, t0)).toBeNull();
  });

  it('Mitlernen zählt als teilweise Wiederholung, wenn das Wort fällig ist', () => {
    const c = s.review(s.newCard(t0), 'good', t0);
    const due = new Date(c.due);
    const implicit = s.implicit(c, true, due)!;
    const explicit = s.review(c, 'good', due);
    expect(implicit).not.toBeNull();
    expect(implicit.reps).toBe(c.reps + 1);
    // teilweise = schwächer als eine echte „gut“-Wiederholung
    expect(implicit.scheduledDays).toBeLessThanOrEqual(explicit.scheduledDays);
  });

  it('als unklar markiert zählt wie vergessen', () => {
    let c = s.review(s.newCard(t0), 'good', t0);
    c = s.review(c, 'good', new Date(c.due));
    const r = s.implicit(c, false, at(1))!;
    expect(r.lapses).toBe(1);
  });

  it('„Kenn ich schon“ gibt einen langen Abstand', () => {
    const c = s.markKnown(t0);
    expect(c.scheduledDays).toBeGreaterThan(20);
    expect(s.isDue(c, at(10))).toBe(false);
  });

  it('Merk-Ziel: niedrigeres Ziel → längere Abstände', () => {
    const low = new MemoryScheduler(0.8);
    const high = new MemoryScheduler(0.95);
    let a = low.review(low.newCard(t0), 'good', t0);
    let b = high.review(high.newCard(t0), 'good', t0);
    a = low.review(a, 'good', new Date(a.due));
    b = high.review(b, 'good', new Date(b.due));
    expect(a.scheduledDays).toBeGreaterThan(b.scheduledDays);
  });

  it('serialisierbar (JSON hin und zurück)', () => {
    const c = s.review(s.newCard(t0), 'good', t0);
    const back = JSON.parse(JSON.stringify(c));
    expect(s.review(back, 'good', at(5)).reps).toBe(2);
  });
});
