import { describe, expect, it } from 'vitest';
import { itemId, type LearnerState, type Sentence, type Word } from '../src/domain/model';
import { MIN_NEW, dailyNewTarget, planSession } from '../src/domain/planner';
import { MemoryScheduler } from '../src/domain/scheduler';
import { applyStep, markWordsKnown, recentAccuracy, retryStep } from '../src/domain/session';

const DAY = 86_400_000;
const t0 = new Date('2027-01-04T08:00:00');
const sch = new MemoryScheduler(0.9);
const empty = (): LearnerState => ({ items: {}, lessons: {}, history: [] });

// Mini-Inhalt: 12 Wörter, Sätze mit genau einem neuen Wort
const w = (id: string, rank: number, group?: string): Word => ({ id, gr: id, de: id, pos: 'noun', rank, ...(group ? { group } : {}) });
const words: Word[] = [
  w('a', 1), w('b', 2), w('c', 3), w('d', 4, 'farbe'), w('e', 5, 'farbe'), w('f', 6), w('g', 7), w('h', 8), w('i', 9), w('j', 10), w('k', 11), w('l', 12),
];
const s = (id: string, lemmas: string[]): Sentence => ({ id, gr: lemmas.join(' '), de: id, lemmas });
const sentences: Sentence[] = [
  s('s1', ['a']), s('s2', ['a', 'b']), s('s3', ['b', 'c']), s('s4', ['c', 'd']), s('s5', ['a', 'e']),
  s('s6', ['f', 'a']), s('s7', ['g', 'b']), s('s8', ['h', 'c']), s('s9', ['i', 'a']), s('s10', ['j', 'b']),
  s('s11', ['k', 'a', 'b']), s('s12', ['l', 'c']), s('s13', ['a', 'b', 'c']), s('s14', ['a', 'c']),
];
const plan = (state: LearnerState, now = t0, minutes = 20, acc?: number) =>
  planSession({ now, minutes, words, sentences, state, scheduler: sch, targetRetention: 0.9, ...(acc !== undefined ? { recentAccuracy: acc } : {}) });

describe('Tagesplanung', () => {
  it('ein neues Wort pro Satz – alle anderen Wörter sind schon bekannt', () => {
    const p = plan(empty());
    const known = new Set<string>();
    for (const step of p.steps) {
      if (step.kind !== 'new') continue;
      const sen = sentences.find((x) => x.id === step.sentenceId)!;
      for (const l of sen.lemmas) if (l !== step.wordId) expect(known.has(l)).toBe(true);
      known.add(step.wordId);
    }
    expect(p.newWordIds.length).toBe(7);
  });

  it('Wörter derselben Gruppe nie am selben Tag neu', () => {
    const p = plan(empty());
    expect(p.newWordIds.includes('d') && p.newWordIds.includes('e')).toBe(false);
  });

  it('auch bei wenig Zeit und schlechter Quote: mindestens drei neue Wörter', () => {
    const p = plan(empty(), t0, 1, 0.5);
    expect(p.newWordIds.length).toBe(MIN_NEW);
  });

  it('Anzahl neuer Wörter passt sich der Erfolgsquote an', () => {
    expect(dailyNewTarget(0.97, 0.9)).toBeGreaterThan(dailyNewTarget(0.88, 0.9));
    expect(dailyNewTarget(0.7, 0.9)).toBe(MIN_NEW);
  });

  it('am selben Tag erneut geöffnet: kein zweiter Schwung neuer Wörter', () => {
    let st = empty();
    const p1 = plan(st);
    for (const step of p1.steps) st = applyStep(st, step, { grade: 'good' }, { now: t0, scheduler: sch, sentence: (id) => sentences.find((x) => x.id === id) });
    const p2 = plan(st, new Date(t0.getTime() + 3_600_000));
    expect(p2.newWordIds.length).toBe(0);
    // freiwillig mehr
    const p3 = planSession({ now: new Date(t0.getTime() + 3_600_000), minutes: 20, words, sentences, state: st, scheduler: sch, targetRetention: 0.9, extraNew: 2 });
    expect(p3.newWordIds.length).toBe(2);
    expect(p3.newWordIds.some((id) => p1.newWordIds.includes(id))).toBe(false);
  });

  it('fällige Wörter werden in neuen Sätzen mitgelernt statt eigener Karten', () => {
    let st = markWordsKnown(empty(), ['a', 'b', 'c'], { now: t0, scheduler: sch });
    // a, b, c fällig machen
    for (const id of ['a', 'b', 'c']) {
      const iid = itemId('word', id);
      st.items[iid] = { ...st.items[iid]!, card: { ...st.items[iid]!.card, due: t0.toISOString(), stability: 3 } };
    }
    const p = plan(st);
    expect(p.coveredByNew).toBeGreaterThan(0);
    const reviewFocus = p.steps.flatMap((x) => (x.kind === 'review' ? x.focus : []));
    // was im neuen Satz schon vorkam, bekommt keine extra Karte
    const coveredInNew = new Set(p.steps.flatMap((x) => (x.kind === 'new' ? sentences.find((y) => y.id === x.sentenceId)!.lemmas : [])));
    for (const f of reviewFocus) expect(coveredInNew.has(f)).toBe(false);
  });

  it('was nicht ins Zeitbudget passt, wird verschoben – nicht angezeigt', () => {
    let st = markWordsKnown(empty(), words.map((x) => x.id), { now: t0, scheduler: sch });
    for (const x of words) {
      const iid = itemId('word', x.id);
      st.items[iid] = { ...st.items[iid]!, card: { ...st.items[iid]!.card, due: t0.toISOString(), stability: 3 } };
    }
    const p = plan(st, t0, 1);
    expect(p.deferred).toBeGreaterThan(0);
    expect(p.estimatedMinutes).toBeLessThanOrEqual(2);
  });

  it('Fundament-Wörter bekommen keine eigenen Karten', () => {
    let st = markWordsKnown(empty(), ['a'], { now: t0, scheduler: sch });
    const iid = itemId('word', 'a');
    st.items[iid] = { ...st.items[iid]!, card: { ...st.items[iid]!.card, due: t0.toISOString(), stability: 120 } };
    const p = plan(st);
    expect(p.steps.some((x) => x.kind === 'review' && x.focus.includes('a'))).toBe(false);
  });
});

describe('Auswertung', () => {
  const ctx = (now = t0) => ({ now, scheduler: sch, sentence: (id: string) => sentences.find((x) => x.id === id) });

  it('angetipptes Wort zählt als vergessen, die anderen als mitgelernt', () => {
    let st = markWordsKnown(empty(), ['a', 'b'], ctx());
    const later = new Date(t0.getTime() + 60 * DAY);
    st = applyStep(st, { kind: 'new', sentenceId: 's3', wordId: 'c', mode: 'listen' }, { grade: 'good', unclear: ['b'] }, ctx(later));
    expect(st.items[itemId('word', 'b')]!.card.lapses).toBe(1);
    expect(st.items[itemId('word', 'c')]).toBeDefined();
  });

  it('nicht gewusst → Schritt kommt am Ende nochmal als Übung', () => {
    const r = retryStep({ kind: 'new', sentenceId: 's1', wordId: 'a', mode: 'listen' }, { grade: 'again' });
    expect(r?.kind).toBe('practice');
    expect(retryStep({ kind: 'new', sentenceId: 's1', wordId: 'a', mode: 'listen' }, { grade: 'good' })).toBeNull();
  });

  it('Übung am selben Tag verändert die Abstände nicht', () => {
    let st = applyStep(empty(), { kind: 'new', sentenceId: 's1', wordId: 'a', mode: 'listen' }, { grade: 'good' }, ctx());
    const before = st.items[itemId('word', 'a')]!.card;
    st = applyStep(st, { kind: 'practice', sentenceId: 's1', focus: ['a'], mode: 'speak' }, { grade: 'good' }, ctx());
    expect(st.items[itemId('word', 'a')]!.card).toEqual(before);
  });

  it('Erfolgsquote braucht genug Antworten', () => {
    let st = empty();
    expect(recentAccuracy(st.history, t0)).toBeUndefined();
    for (let i = 0; i < 25; i++) st = applyStep(st, { kind: 'letter', letterId: 'α' }, { grade: i < 20 ? 'good' : 'again' }, ctx());
    expect(recentAccuracy(st.history, t0)).toBeCloseTo(0.8);
  });
});
