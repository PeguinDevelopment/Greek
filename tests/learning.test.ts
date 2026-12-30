// Wortschatz-Lektionen, Übungen, Wertung einer Runde und „Heute lernen“.
import { describe, expect, it } from 'vitest';
import { emptyLearner } from '../src/data/appState';
import { interleave, learnRound, lettersOf, retryOf, reviewRound, tilesCorrect, type Exercise, type ExerciseContext } from '../src/domain/exercises';
import { buildLessons, completePass, lessonStatus, PASSES, splitSizes, splitWords, type VocabLesson } from '../src/domain/lessons';
import { itemId, type LearnerState, type Sentence, type Word } from '../src/domain/model';
import { applyRound, emptyResult, gradeOf, setMnemonic } from '../src/domain/round';
import { MemoryScheduler } from '../src/domain/scheduler';
import { markWordsKnown, recentAccuracy } from '../src/domain/session';
import { dueWords, nextLesson, planEmpty, planToday } from '../src/domain/today';

const DAY = 86_400_000;
const t0 = new Date('2027-01-04T08:00:00');
const sch = new MemoryScheduler(0.9);

/** reproduzierbarer Zufall */
function rng(seed = 1) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

const w = (id: string, rank: number, extra: Partial<Word> = {}): Word => ({ id, gr: `λέξη${id}`, de: `Wort ${id}`, pos: 'noun', rank, ...extra });
const words: Word[] = Array.from({ length: 30 }, (_, i) => w(`w${i + 1}`, i + 1, i === 3 || i === 5 ? { group: 'farbe' } : {}));
// Zwei Wörter mit echter Schreibweise für die Buchstaben-Bausteine
words[0] = { ...words[0]!, gr: 'καφές', de: 'Kaffee' };
words[1] = { ...words[1]!, gr: 'νερό', de: 'Wasser' };
const byId = new Map(words.map((x) => [x.id, x]));
const sentences: Sentence[] = [];
for (let i = 2; i <= 30; i++) {
  sentences.push({ id: `s${i}a`, gr: `λέξηw${i - 1} λέξηw${i}`, de: `Satz ${i}a`, lemmas: [`w${i - 1}`, `w${i}`] });
  sentences.push({ id: `s${i}b`, gr: `λέξηw${i} λέξηw1 λέξηw2`, de: `Satz ${i}b`, lemmas: [`w${i}`, 'w1', 'w2'] });
}
const ctx = (known: string[] = [], seed = 1): ExerciseContext => ({
  words: byId,
  sentencesWith: (id) => sentences.filter((s) => s.lemmas.includes(id)),
  known: new Set(known),
  hasImage: (id) => id === 'w1',
  rng: rng(seed),
});
const apply = { now: t0, scheduler: sch, sentence: (id: string) => sentences.find((s) => s.id === id) };

describe('Lektionen', () => {
  it('eine Stufe mit 25 Wörtern ergibt 8, 8 und 9 Wörter', () => {
    expect(splitSizes(25)).toEqual([8, 8, 9]);
    expect(splitSizes(9)).toEqual([9]);
    expect(splitSizes(0)).toEqual([]);
  });
  it('zwei Wörter derselben Gruppe landen nicht in derselben Lektion', () => {
    const parts = splitWords(words.slice(0, 25));
    for (const p of parts) expect(p.filter((x) => x.group === 'farbe').length).toBeLessThanOrEqual(1);
    expect(parts.flat().length).toBe(25);
  });
  it('Katalog: Stufen-Lektionen fortlaufend nummeriert, Themen-Lektionen getrennt', () => {
    const fam = [...words, w('f1', 31, { family: true }), w('p1', 32, { theme: 'pronouns' })];
    const cat = buildLessons(fam, 25, ['p1', 'gibtsnicht']);
    expect(cat.stages[0]!.lessons.map((l) => l.number)).toEqual([1, 2, 3]);
    expect(cat.stages.flatMap((s) => s.lessons).flatMap((l) => l.wordIds)).not.toContain('f1');
    expect(cat.themes.find((t) => t.id === 'pronouns')!.wordIds).toEqual(['p1']);
    expect(cat.themes.some((t) => t.theme === 'family' && t.wordIds.includes('f1'))).toBe(true);
  });
  it('Durchgänge zählen bis 4, danach ist die Lektion sicher', () => {
    const lesson: VocabLesson = { id: 'w1-1', title: 'L', wordIds: ['w1', 'w2'] };
    let st = emptyLearner();
    for (let i = 0; i < 6; i++) st = completePass(st, lesson.id, new Date(t0.getTime() + i * DAY));
    const status = lessonStatus(lesson, st, new Date(t0.getTime() + 10 * DAY));
    expect(status.passes).toBe(PASSES);
    expect(status.next).toBeNull();
    expect(status.percent).toBe(100);
  });
});

describe('Übungen', () => {
  const lessonIds = ['w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7', 'w8'];
  it('Durchgang 1: Kennenlernen, dann jedes Wort 5×, nie zweimal hintereinander dasselbe Wort', () => {
    const ex = learnRound({ wordIds: lessonIds, pass: 1, introduce: new Set(lessonIds) }, ctx());
    expect(ex.filter((e) => e.kind === 'intro').length).toBe(8);
    for (const id of lessonIds) expect(ex.filter((e) => e.wordId === id && e.kind !== 'intro').length).toBe(5);
    const noIntro = ex.filter((e) => e.kind !== 'intro');
    for (let i = 1; i < ex.length; i++) {
      if (ex[i]!.kind !== 'intro' && ex[i - 1]!.kind !== 'intro') expect(ex[i]!.wordId, `Position ${i}`).not.toBe(ex[i - 1]!.wordId);
    }
    // erste Übung eines Wortes kommt erst nach seiner Kennenlern-Karte
    for (const id of lessonIds) expect(ex.findIndex((e) => e.wordId === id)).toBe(ex.findIndex((e) => e.wordId === id && e.kind === 'intro'));
    // nur Erkennen in Durchgang 1
    expect(new Set(noIntro.map((e) => e.kind))).toEqual(new Set(['pickDe', 'pickImage']));
  });
  it('Bild-Übung nur bei Wörtern mit Bild', () => {
    const ex = learnRound({ wordIds: lessonIds, pass: 1, introduce: new Set() }, ctx());
    for (const e of ex.filter((x) => x.kind === 'pickImage')) expect(e.wordId).toBe('w1');
  });
  it('Durchgang 2 bringt Sätze, Durchgang 4 baut ohne Auswahl', () => {
    const known = words.slice(0, 20).map((x) => x.id);
    const p2 = learnRound({ wordIds: lessonIds, pass: 2, introduce: new Set() }, ctx(known));
    expect(p2.some((e) => e.kind === 'gap' || e.kind === 'listenSentence')).toBe(true);
    const p4 = learnRound({ wordIds: lessonIds, pass: 4, introduce: new Set() }, ctx(known));
    expect(p4.some((e) => e.kind === 'listenBuild' || e.kind === 'tapWord')).toBe(true);
  });
  it('Auswahl: richtige Antwort genau einmal, 4 verschiedene Möglichkeiten, keine aus derselben Gruppe', () => {
    const ex = learnRound({ wordIds: lessonIds, pass: 1, introduce: new Set() }, ctx(words.map((x) => x.id)));
    for (const e of ex) {
      if (!('options' in e)) continue;
      expect(new Set(e.options).size).toBe(4);
      expect(e.answer).toBeGreaterThanOrEqual(0);
      if (e.wordId === 'w4') expect(e.options).not.toContain(e.kind === 'pickDe' ? 'Wort w6' : 'λέξηw6');
    }
  });
  it('Sätze enthalten nur bekannte Wörter und Wörter der Lektion', () => {
    const known = ['w1', 'w2', 'w3'];
    const ex = reviewRound(['w4'], 'sentences', ctx(known));
    for (const e of ex) {
      if (!('sentenceId' in e)) continue;
      const s = sentences.find((x) => x.id === e.sentenceId)!;
      for (const l of s.lemmas) expect(['w1', 'w2', 'w3', 'w4']).toContain(l);
    }
  });
  it('ohne passenden Satz weicht die Übung auf eine Einzelwort-Übung aus', () => {
    const ex = reviewRound(['w20'], 'sentences', ctx([]));
    expect(ex.length).toBe(3);
    expect(ex.every((e) => !('sentenceId' in e))).toBe(true);
  });
  it('Buchstaben-Bausteine: Wort plus zwei fremde Buchstaben, Akzente bleiben', () => {
    expect(lettersOf('καφές')).toEqual(['κ', 'α', 'φ', 'έ', 'ς']);
    const ex = reviewRound(['w1'], 'solo', ctx([], 3), 12).find((e) => e.kind === 'letters');
    expect(ex && ex.kind === 'letters' && ex.tiles.length).toBe(7);
    if (ex && ex.kind === 'letters') {
      expect(tilesCorrect(ex, ex.target)).toBe(true);
      expect(tilesCorrect(ex, ['κ', 'α', 'φ', 'ε', 'ς'])).toBe(false);
    }
  });
  it('Wiederholung nach Fehler mischt die Antworten neu, die richtige bleibt richtig', () => {
    const e = reviewRound(['w2'], 'solo', ctx(words.map((x) => x.id))).find((x) => 'options' in x) as Extract<Exercise, { options: string[] }>;
    const r = retryOf(e, rng(9)) as typeof e;
    expect(r.retry).toBe(true);
    expect(r.options[r.answer]).toBe(e.options[e.answer]);
  });
  it('Mischen: nie dasselbe Wort hintereinander, wenn es sich vermeiden lässt', () => {
    const mk = (id: string, n: number) => Array.from({ length: n }, () => ({ kind: 'intro', wordId: id }) as Exercise);
    const out = interleave([mk('a', 3), mk('b', 3), mk('c', 3)], rng(5));
    for (let i = 1; i < out.length; i++) expect(out[i]!.wordId).not.toBe(out[i - 1]!.wordId);
  });
});

describe('Wertung einer Runde', () => {
  it('alles richtig = gut, einzelne Fehler = schwer, mehr als die Hälfte falsch = nochmal', () => {
    expect(gradeOf({ attempts: 5, wrong: 0 })).toBe('good');
    expect(gradeOf({ attempts: 6, wrong: 2 })).toBe('hard');
    expect(gradeOf({ attempts: 6, wrong: 4 })).toBe('again');
  });
  it('neue Wörter kommen in die Wiederholung, der Durchgang wird gezählt', () => {
    const r = { ...emptyResult(), words: { w1: { attempts: 5, wrong: 0 }, w2: { attempts: 6, wrong: 4 } }, answers: 11, correct: 7, seconds: 120, lessonPass: 'w1-1' };
    const st = applyRound(emptyLearner(), r, apply);
    expect(st.items[itemId('word', 'w1')]).toBeDefined();
    expect(st.items[itemId('word', 'w2')]!.card.lapses).toBe(0);
    expect(st.vocab['w1-1']!.passes).toBe(1);
    expect(st.history[0]).toMatchObject({ answers: 11, correct: 7, newWords: 2, seconds: 120 });
  });
  it('zweite Runde am selben Tag verändert die Abstände nicht', () => {
    const r = { ...emptyResult(), words: { w1: { attempts: 5, wrong: 0 } } };
    const st1 = applyRound(emptyLearner(), r, apply);
    const st2 = applyRound(st1, { ...emptyResult(), words: { w1: { attempts: 3, wrong: 3 } } }, { ...apply, now: new Date(t0.getTime() + 3_600_000) });
    expect(st2.items[itemId('word', 'w1')]!.card).toEqual(st1.items[itemId('word', 'w1')]!.card);
  });
  it('richtig verstandene Sätze zählen für die anderen bekannten Wörter mit', () => {
    let st = markWordsKnown(emptyLearner(), ['w1'], apply);
    const iid = itemId('word', 'w1');
    st.items[iid] = { ...st.items[iid]!, card: { ...st.items[iid]!.card, due: t0.toISOString() } };
    const later = new Date(t0.getTime() + DAY);
    const before = st.items[iid]!.card;
    st = applyRound(st, { ...emptyResult(), words: { w2: { attempts: 3, wrong: 0 } }, sentencesOk: ['s2a'] }, { ...apply, now: later });
    expect(st.items[iid]!.card.reps).toBeGreaterThan(before.reps);
  });
  it('Eselsbrücke speichern und löschen', () => {
    let st = setMnemonic(emptyLearner(), 'w1', '  Kaffee wie café ');
    expect(st.mnemonics.w1).toBe('Kaffee wie café');
    st = setMnemonic(st, 'w1', ' ');
    expect(st.mnemonics.w1).toBeUndefined();
  });
  it('Erfolgsquote braucht genug Antworten', () => {
    let st: LearnerState = emptyLearner();
    expect(recentAccuracy(st.history, t0)).toBeUndefined();
    st = applyRound(st, { ...emptyResult(), answers: 25, correct: 20 }, apply);
    expect(recentAccuracy(st.history, t0)).toBeCloseTo(0.8);
  });
});

describe('Heute lernen', () => {
  const cat = buildLessons(words, 25, []);
  const order = cat.stages.flatMap((s) => s.lessons);
  const plan = (state: LearnerState, mode: Parameters<typeof planToday>[0]['mode'] = 'recommended', now = t0, minutes = 20) =>
    planToday({ now, mode, minutes, words, order, themes: cat.themes, state, scheduler: sch });

  it('ohne Fortschritt: die erste Lektion, Durchgang 1', () => {
    const p = plan(emptyLearner());
    expect(p.lesson?.lesson.id).toBe('w1-1');
    expect(p.lesson?.pass).toBe(1);
  });
  it('angefangene Lektion geht vor, aber nicht am selben Tag', () => {
    const st = completePass(emptyLearner(), 'w1-1', t0);
    expect(nextLesson(order, cat.themes, st, new Date(t0.getTime() + 3_600_000))?.lesson.id).toBe('w1-2');
    expect(nextLesson(order, cat.themes, st, new Date(t0.getTime() + DAY))).toMatchObject({ lesson: { id: 'w1-1' }, pass: 2 });
  });
  it('„Nur Neues“ ohne Wiederholungen, „Nur wiederholen“ ohne Lektion', () => {
    let st = markWordsKnown(emptyLearner(), ['w20', 'w21'], apply);
    for (const id of ['w20', 'w21']) {
      const iid = itemId('word', id);
      st.items[iid] = { ...st.items[iid]!, card: { ...st.items[iid]!.card, due: t0.toISOString(), stability: 3 } };
    }
    expect(plan(st, 'new').reviewWordIds).toEqual([]);
    const solo = plan(st, 'solo');
    expect(solo.lesson).toBeUndefined();
    expect(solo.reviewWordIds.sort()).toEqual(['w20', 'w21']);
  });
  it('was nicht ins Zeitbudget passt, wird verschoben', () => {
    let st = markWordsKnown(emptyLearner(), words.map((x) => x.id), apply);
    for (const x of words) {
      const iid = itemId('word', x.id);
      st.items[iid] = { ...st.items[iid]!, card: { ...st.items[iid]!.card, due: t0.toISOString(), stability: 3 } };
    }
    const p = plan(st, 'solo', t0, 5);
    expect(p.deferred).toBeGreaterThan(0);
    expect(p.reviewWordIds.length).toBeLessThan(words.length);
  });
  it('Fundament-Wörter bekommen keine eigenen Übungen', () => {
    let st = markWordsKnown(emptyLearner(), ['w1'], apply);
    const iid = itemId('word', 'w1');
    st.items[iid] = { ...st.items[iid]!, card: { ...st.items[iid]!.card, due: t0.toISOString(), stability: 120 } };
    expect(dueWords(words, st, sch, t0)).not.toContain('w1');
  });
  it('alles erledigt: Plan ist leer', () => {
    let st = emptyLearner();
    for (const l of order) for (let i = 0; i < PASSES; i++) st = completePass(st, l.id, new Date(t0.getTime() - (10 - i) * DAY));
    expect(planEmpty(plan(st))).toBe(true);
  });
});
