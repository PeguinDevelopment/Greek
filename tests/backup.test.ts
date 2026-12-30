import { describe, expect, it } from 'vitest';
import { defaultState, migrate, StateFormatError } from '../src/data/appState';
import { exportBackup, parseBackup } from '../src/data/backup';
import { MemoryScheduler } from '../src/domain/scheduler';

const now = new Date('2026-03-01T10:00:00');

function sampleState() {
  const s = defaultState(now);
  const card = new MemoryScheduler(0.9).newCard(now);
  s.learner.items['word:nai'] = { card, introducedAt: now.toISOString() };
  s.learner.lessons['a1'] = { completedAt: now.toISOString(), via: 'lesson' };
  s.learner.history.push({ day: '2026-03-01', answers: 3, correct: 2, newWords: 1, seconds: 90 });
  s.settings.minutesPerDay = 15;
  s.onboarded = true;
  return s;
}

describe('Backup', () => {
  it('Export und Import ergeben denselben Stand', () => {
    const s = sampleState();
    expect(parseBackup(exportBackup(s, now))).toEqual(s);
  });
  it('lehnt fremde Dateien ab', () => {
    expect(() => parseBackup('kein json')).toThrow(StateFormatError);
    expect(() => parseBackup('{"foo": 1}')).toThrow(StateFormatError);
    expect(() => parseBackup(JSON.stringify({ app: 'koukos-griechisch', state: { version: 1 } }))).toThrow(StateFormatError);
  });
  it('lehnt neuere Versionen ab', () => {
    expect(() => migrate({ ...sampleState(), version: 99 })).toThrow(/neueren/);
  });
});

describe('Migration', () => {
  it('ergänzt fehlende und begrenzt unsinnige Einstellungen', () => {
    const raw = { ...sampleState(), settings: { minutesPerDay: 1000, retention: 'x' } };
    const s = migrate(raw);
    expect(s.settings.minutesPerDay).toBe(120);
    expect(s.settings.retention).toBe(0.9);
    expect(s.settings.mascot).toBe(true);
  });
  it('Version 1: Wort-Fortschritt wird zurückgesetzt, Alphabet und Grammatik bleiben', () => {
    const raw = sampleState() as unknown as { version: number; learner: Record<string, unknown> & { items: Record<string, unknown> } };
    raw.version = 1;
    raw.learner.items['letter:α'] = raw.learner.items['word:nai'];
    delete raw.learner.vocab;
    delete raw.learner.conjugation;
    const s = migrate(raw);
    expect(s.learner.items['word:nai']).toBeUndefined();
    expect(s.learner.items['letter:α']).toBeDefined();
    expect(s.learner.lessons.a1).toBeDefined();
    expect(s.learner.vocab).toEqual({});
    expect(s.learner.conjugation.day).toEqual({ day: '', count: 0 });
    expect(s.version).toBe(2);
  });
  it('erkennt kaputte Einträge', () => {
    const raw = sampleState() as unknown as { learner: { items: Record<string, unknown> } };
    raw.learner.items['word:x'] = { card: null };
    expect(() => migrate(raw)).toThrow(StateFormatError);
  });
});
