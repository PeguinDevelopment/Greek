// Kennzahlen für Übersichten und „Fortschritt“.
import { itemId, parseItemId, type ItemId, type LearnerState, type Word } from './model';
import { isFundament, SECONDS_PER_EXERCISE } from './today';
import { REVIEW_REPS } from './exercises';
import type { MemoryScheduler } from './scheduler';
import { dayKey } from './text';

/** Wörter einer Wortstufe: die Wörter ohne Familien-Paket, nach Rang, in Blöcken zu `stageSize`. */
export function stageWords(words: readonly Word[], stage: number, stageSize: number): Word[] {
  const regular = words.filter(inStages).sort((a, b) => a.rank - b.rank);
  return regular.slice((stage - 1) * stageSize, stage * stageSize);
}

export interface StageInfo {
  stage: number;
  from: number;
  to: number;
  total: number;
  learned: number;
  done: boolean;
  examples: string[];
}

/** Wörter in den Stufen: ohne Familien-Paket und Themen-Wörter */
export const inStages = (w: Word): boolean => !w.family && !w.theme;

export function stages(words: readonly Word[], state: LearnerState, stageSize: number): StageInfo[] {
  const regular = words.filter(inStages);
  const max = Math.ceil(regular.length / stageSize);
  const out: StageInfo[] = [];
  for (let s = 1; s <= max; s++) {
    const inStage = stageWords(regular, s, stageSize);
    const learned = inStage.filter((w) => state.items[itemId('word', w.id)]).length;
    out.push({
      stage: s,
      from: (s - 1) * stageSize + 1,
      to: (s - 1) * stageSize + inStage.length,
      total: inStage.length,
      learned,
      done: inStage.length > 0 && learned === inStage.length,
      examples: inStage.slice(0, 3).map((w) => w.gr),
    });
  }
  return out;
}

export interface Stats {
  learnedWords: number;
  fundamentWords: number;
  problemWords: string[];
  retention30: number | undefined;
}

export function stats(words: readonly Word[], state: LearnerState, scheduler: MemoryScheduler, now: Date): Stats {
  let learned = 0;
  let fundament = 0;
  const problems: string[] = [];
  for (const w of words) {
    const p = state.items[itemId('word', w.id)];
    if (!p) continue;
    learned++;
    if (isFundament(w, state, scheduler)) fundament++;
    if (scheduler.isProblem(p.card)) problems.push(w.id);
  }
  const from = dayKey(new Date(now.getTime() - 30 * 86_400_000));
  const recent = state.history.filter((d) => d.day > from);
  const answers = recent.reduce((n, d) => n + d.answers, 0);
  return {
    learnedWords: learned,
    fundamentWords: fundament,
    problemWords: problems,
    retention30: answers >= 10 ? recent.reduce((n, d) => n + d.correct, 0) / answers : undefined,
  };
}

/**
 * Vorschau: erwartete Lernzeit der nächsten Tage (Minuten).
 * Wiederholungen werden – wie in der Tagesplanung – höchstens bis zum Zeitbudget eingeplant,
 * Überhang rutscht in den nächsten Tag.
 */
export function forecast(
  words: readonly Word[],
  state: LearnerState,
  scheduler: MemoryScheduler,
  now: Date,
  minutesPerDay: number,
  days = 7,
): { day: string; minutes: number }[] {
  const dueByDay = new Array<number>(days).fill(0);
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  for (const [iid, p] of Object.entries(state.items) as [ItemId, NonNullable<LearnerState['items'][ItemId]>][]) {
    const { kind, id } = parseItemId(iid);
    if (kind === 'word') {
      const w = words.find((x) => x.id === id);
      if (w && isFundament(w, state, scheduler)) continue;
    }
    const d = Math.floor((new Date(p.card.due).getTime() - start.getTime()) / 86_400_000);
    dueByDay[Math.max(0, Math.min(days - 1, d))]! += d < days ? 1 : 0;
  }
  // Ein Durchgang einer Lektion kostet jeden Tag etwa gleich viel (8 Wörter × 5 Übungen)
  const newSeconds = 8 * 5 * SECONDS_PER_EXERCISE;
  const perReview = REVIEW_REPS * SECONDS_PER_EXERCISE;
  const budget = minutesPerDay * 60;
  let carry = 0;
  return dueByDay.map((n, i) => {
    const reviews = n + carry;
    const reviewSeconds = Math.min(reviews * perReview, Math.max(0, budget - newSeconds));
    carry = reviews - Math.floor(reviewSeconds / perReview);
    const d = new Date(start.getTime() + i * 86_400_000);
    return { day: dayKey(d), minutes: Math.round((newSeconds + reviewSeconds) / 60) };
  });
}
