// „Heute lernen“ (KONZEPT.md, Abschnitt 3.7): Vorschlag aus nächstem Durchgang und fälligen Wiederholungen,
// oder man wählt selbst. Reine Funktion: Lernstand + Lektionen → Plan.
//
// - nächster Durchgang: zuerst angefangene Lektionen, deren letzter Durchgang nicht heute war, sonst die nächste neue
// - Wiederholungen: fällige Wörter, die man am ehesten vergisst, so viele, wie ins Zeitbudget passen
// - Fundament-Wörter (häufig + sicher) bekommen keine eigenen Übungen mehr, sie werden über Sätze gepflegt
// - was nicht ins Budget passt, wird still auf die nächsten Tage verschoben (kein „Rückstand“)
import { LEARN_REPS, LEARN_REPS_LARGE, REVIEW_REPS } from './exercises';
import { lessonStatus, type VocabLesson } from './lessons';
import { itemId, parseItemId, type ItemId, type LearnerState, type Word } from './model';
import type { MemoryScheduler } from './scheduler';

export type TodayMode = 'recommended' | 'new' | 'solo' | 'sentences';

/** Fundament-Wörter: so häufig, dass sie ständig in Sätzen vorkommen */
export const FUNDAMENT_MAX_RANK = 400;
/** geschätzte Sekunden pro Übung */
export const SECONDS_PER_EXERCISE = 9;
const MIN_REVIEWS_WHEN_DUE = 5;
const MAX_LETTERS = 4;
const MAX_GRAMMAR = 2;

export function isFundament(word: Word, state: LearnerState, scheduler: MemoryScheduler): boolean {
  const p = state.items[itemId('word', word.id)];
  return !!p && word.rank <= FUNDAMENT_MAX_RANK && scheduler.isStable(p.card);
}

/** Welche Lektion ist als Nächstes dran? `order` = Stufen-Lektionen in Reihenfolge (Themen kommen nur, wenn angefangen). */
export function nextLesson(order: readonly VocabLesson[], themes: readonly VocabLesson[], state: LearnerState, now: Date): { lesson: VocabLesson; pass: number } | null {
  const started = [...themes, ...order]
    .map((lesson) => ({ lesson, st: lessonStatus(lesson, state, now), at: state.vocab[lesson.id]?.lastPassAt ?? '' }))
    .filter((x) => x.st.passes > 0 && x.st.next !== null && !x.st.restToday)
    .sort((a, b) => a.at.localeCompare(b.at));
  if (started[0]) return { lesson: started[0].lesson, pass: started[0].st.next! };
  const fresh = order.find((l) => !state.vocab[l.id]);
  return fresh ? { lesson: fresh, pass: 1 } : null;
}

export interface TodayInput {
  now: Date;
  mode: TodayMode;
  /** Zeitbudget heute (Minuten, schon abzüglich der heute gelernten Zeit) */
  minutes: number;
  words: readonly Word[];
  order: readonly VocabLesson[];
  themes: readonly VocabLesson[];
  state: LearnerState;
  scheduler: MemoryScheduler;
}

export interface TodayPlan {
  lesson?: { lesson: VocabLesson; pass: number };
  reviewWordIds: string[];
  letterIds: string[];
  grammarIds: string[];
  /** fällige Wörter, die still auf später verschoben wurden */
  deferred: number;
  estimatedMinutes: number;
}

export function lessonSeconds(lesson: VocabLesson, state: LearnerState): number {
  const n = lesson.wordIds.length;
  const intros = lesson.wordIds.filter((id) => !state.items[itemId('word', id)]).length;
  return (n * (n > 10 ? LEARN_REPS_LARGE : LEARN_REPS) + intros) * SECONDS_PER_EXERCISE;
}

/** Fällige Wörter, die eine eigene Wiederholung brauchen, die am ehesten vergessenen zuerst */
export function dueWords(words: readonly Word[], state: LearnerState, scheduler: MemoryScheduler, now: Date): string[] {
  return words
    .flatMap((w) => {
      const p = state.items[itemId('word', w.id)];
      if (!p || !scheduler.isDue(p.card, now) || isFundament(w, state, scheduler)) return [];
      return [{ id: w.id, r: scheduler.retrievability(p.card, now) }];
    })
    .sort((a, b) => a.r - b.r)
    .map((x) => x.id);
}

export function planToday(input: TodayInput): TodayPlan {
  const { now, mode, state, scheduler } = input;
  const budget = Math.max(5, input.minutes) * 60;
  const lesson = mode === 'recommended' || mode === 'new' ? (nextLesson(input.order, input.themes, state, now) ?? undefined) : undefined;
  let used = lesson ? lessonSeconds(lesson.lesson, state) : 0;

  const lessonWords = new Set(lesson?.lesson.wordIds ?? []);
  const due = mode === 'new' ? [] : dueWords(input.words, state, scheduler, now).filter((id) => !lessonWords.has(id));
  const perReview = REVIEW_REPS * SECONDS_PER_EXERCISE;
  const fit = Math.max(due.length ? Math.min(due.length, MIN_REVIEWS_WHEN_DUE) : 0, Math.floor(Math.max(0, budget - used) / perReview));
  const reviewWordIds = due.slice(0, fit);
  used += reviewWordIds.length * perReview;

  const dueItems = (kind: 'letter' | 'grammar', max: number) =>
    mode !== 'recommended'
      ? []
      : (Object.keys(state.items) as ItemId[])
          .filter((iid) => parseItemId(iid).kind === kind && scheduler.isDue(state.items[iid]!.card, now))
          .slice(0, max)
          .map((iid) => parseItemId(iid).id);
  const letterIds = dueItems('letter', MAX_LETTERS);
  const grammarIds = dueItems('grammar', MAX_GRAMMAR);
  used += (letterIds.length + grammarIds.length) * SECONDS_PER_EXERCISE;

  return {
    ...(lesson ? { lesson } : {}),
    reviewWordIds,
    letterIds,
    grammarIds,
    deferred: due.length - reviewWordIds.length,
    estimatedMinutes: Math.max(1, Math.round(used / 60)),
  };
}

/** Plan leer? Dann ist für heute nichts mehr dran. */
export const planEmpty = (p: TodayPlan): boolean => !p.lesson && !p.reviewWordIds.length && !p.letterIds.length && !p.grammarIds.length;
