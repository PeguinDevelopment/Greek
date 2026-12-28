// Wertet die Antwort zu einem Lernschritt aus und liefert den neuen Lernstand (unveränderlich).
import { itemId, type Grade, type ItemId, type ItemProgress, type LearnerState, type Sentence } from './model';
import type { SessionStep } from './planner';
import type { MemoryScheduler } from './scheduler';
import { dayKey } from './text';

export interface StepResult {
  grade: Grade;
  /** Wörter, die angetippt wurden, weil sie unklar waren */
  unclear?: string[];
  seconds?: number;
}

export interface ApplyContext {
  now: Date;
  scheduler: MemoryScheduler;
  sentence?: (id: string) => Sentence | undefined;
}

const correctGrades: ReadonlySet<Grade> = new Set(['hard', 'good', 'easy']);

export function applyStep(state: LearnerState, step: SessionStep, result: StepResult, ctx: ApplyContext): LearnerState {
  const { now, scheduler } = ctx;
  const items = { ...state.items };
  const nowIso = now.toISOString();
  const unclear = new Set(result.unclear ?? []);

  const reviewItem = (iid: ItemId, grade: Grade) => {
    const prev = items[iid];
    const card = scheduler.review(prev?.card ?? scheduler.newCard(now), grade, now);
    items[iid] = { ...(prev ?? { introducedAt: nowIso }), card } satisfies ItemProgress;
  };

  /** Mitlernen: alle anderen bekannten Wörter im Satz */
  const creditOthers = (sentenceId: string, skip: ReadonlySet<string>) => {
    const s = ctx.sentence?.(sentenceId);
    if (!s) return;
    for (const lemma of new Set(s.lemmas)) {
      if (skip.has(lemma)) continue;
      const iid = itemId('word', lemma);
      const prev = items[iid];
      if (!prev) continue;
      const understood = !unclear.has(lemma);
      if (understood && result.grade === 'again') continue; // Satz nicht verstanden, aber Wort nicht angetippt: keine Aussage
      const card = scheduler.implicit(prev.card, understood, now);
      if (card) items[iid] = { ...prev, card };
    }
  };

  let newWords = 0;
  switch (step.kind) {
    case 'new': {
      const iid = itemId('word', step.wordId);
      if (!items[iid]) newWords = 1;
      reviewItem(iid, unclear.has(step.wordId) ? 'again' : result.grade);
      creditOthers(step.sentenceId, new Set([step.wordId]));
      break;
    }
    case 'review': {
      for (const w of step.focus) reviewItem(itemId('word', w), unclear.has(w) ? 'again' : result.grade);
      creditOthers(step.sentenceId, new Set(step.focus));
      break;
    }
    case 'practice': {
      // Übung am selben Tag: verändert die Abstände nur, wenn etwas klar nicht saß
      for (const w of step.focus) {
        if (result.grade === 'again' || unclear.has(w)) reviewItem(itemId('word', w), 'again');
      }
      break;
    }
    case 'letter':
      reviewItem(itemId('letter', step.letterId), result.grade);
      break;
    case 'grammar':
      reviewItem(itemId('grammar', step.lessonId), result.grade);
      break;
  }

  return {
    ...state,
    items,
    history: logAnswer(state.history, now, correctGrades.has(result.grade) && unclear.size === 0, newWords, result.seconds ?? 0),
  };
}

/** Nicht gewusst? Dann kommt der Schritt am Ende der Sitzung nochmal – als Übung. */
export function retryStep(step: SessionStep, result: StepResult): SessionStep | null {
  if (result.grade !== 'again') return null;
  switch (step.kind) {
    case 'new':
      return { kind: 'practice', sentenceId: step.sentenceId, focus: [step.wordId], mode: 'listen' };
    case 'review':
      return { kind: 'practice', sentenceId: step.sentenceId, focus: step.focus, mode: 'listen' };
    default:
      return null;
  }
}

export function logAnswer(history: LearnerState['history'], now: Date, correct: boolean, newWords: number, seconds: number) {
  const day = dayKey(now);
  const last = history[history.length - 1];
  const entry = last && last.day === day ? { ...last } : { day, answers: 0, correct: 0, newWords: 0, seconds: 0 };
  entry.answers += 1;
  entry.correct += correct ? 1 : 0;
  entry.newWords += newWords;
  entry.seconds += seconds;
  const rest = last && last.day === day ? history.slice(0, -1) : history;
  // 365 Tage reichen für Statistik und Anpassung
  return [...rest, entry].slice(-365);
}

/** Erfolgsquote der letzten `days` Tage (undefined, wenn zu wenig Daten). */
export function recentAccuracy(history: LearnerState['history'], now: Date, days = 7, minAnswers = 20): number | undefined {
  const from = dayKey(new Date(now.getTime() - days * 86_400_000));
  const recent = history.filter((d) => d.day > from);
  const answers = recent.reduce((n, d) => n + d.answers, 0);
  if (answers < minAnswers) return undefined;
  return recent.reduce((n, d) => n + d.correct, 0) / answers;
}

/** „Kenn ich schon“ bzw. bestandener Test zum Überspringen */
export function markWordsKnown(state: LearnerState, wordIds: readonly string[], ctx: ApplyContext): LearnerState {
  const items = { ...state.items };
  const nowIso = ctx.now.toISOString();
  for (const id of wordIds) {
    const iid = itemId('word', id);
    if (items[iid]) continue;
    items[iid] = { card: ctx.scheduler.markKnown(ctx.now), introducedAt: nowIso, skipped: true };
  }
  return { ...state, items };
}

/** Lektion abgeschlossen (Alphabet, Grammatik, Laute …). Lernobjekte werden in die Wiederholung aufgenommen. */
export function completeLesson(
  state: LearnerState,
  lessonId: string,
  via: 'lesson' | 'test',
  newItems: readonly ItemId[],
  ctx: ApplyContext,
): LearnerState {
  const items = { ...state.items };
  const nowIso = ctx.now.toISOString();
  for (const iid of newItems) {
    if (items[iid]) continue;
    const card = via === 'test' ? ctx.scheduler.markKnown(ctx.now) : ctx.scheduler.review(ctx.scheduler.newCard(ctx.now), 'good', ctx.now);
    items[iid] = { card, introducedAt: nowIso, ...(via === 'test' ? { skipped: true } : {}) };
  }
  return { ...state, items, lessons: { ...state.lessons, [lessonId]: { completedAt: nowIso, via } } };
}
