// Gemeinsame Bausteine für Lernstand-Änderungen außerhalb der Runden: „Kenn ich schon“, abgeschlossene Lektionen,
// Erfolgsquote. Die Wertung von Übungsrunden steht in round.ts.
import { itemId, type ItemId, type LearnerState, type Sentence } from './model';
import type { MemoryScheduler } from './scheduler';
import { dayKey } from './text';

export interface ApplyContext {
  now: Date;
  scheduler: MemoryScheduler;
  sentence?: (id: string) => Sentence | undefined;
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
