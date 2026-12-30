// Wortschatz-Lektionen und Übungsrunden aus dem App-Zustand (für Übersicht, Startseite und Runden).
import { getWord, hasImage, PRONOUN_WORDS, sentencesWith, STAGE_SIZE, words } from '../content';
import { learnRound, reviewRound, type Exercise, type ExerciseContext, type ReviewMode } from '../domain/exercises';
import { buildLessons, lessonStatus, type VocabLesson } from '../domain/lessons';
import { itemId } from '../domain/model';
import { dueWords, planToday, type TodayMode, type TodayPlan } from '../domain/today';
import type { AppStore } from '../stores/app.svelte';

/** Ein Schritt einer Runde: Wort-Übung, Buchstabe oder Grammatik auffrischen, Pronomen-Tabelle */
export type RoundItem =
  | Exercise
  | { kind: 'letter'; wordId: ''; letterId: string }
  | { kind: 'grammar'; wordId: ''; lessonId: string }
  | { kind: 'pronounTable'; wordId: '' };

export const catalog = buildLessons(words, STAGE_SIZE, PRONOUN_WORDS);
export const stageLessons: VocabLesson[] = catalog.stages.flatMap((s) => s.lessons);
const lessonById = new Map(catalog.all.map((l) => [l.id, l]));
export const getVocabLesson = (id: string): VocabLesson | undefined => lessonById.get(id);
const wordMap = new Map(words.map((w) => [w.id, w]));

/** Wörter, deren Bedeutung man kennt: gelernt oder in einer Lektion mit mindestens einem Durchgang */
export function knownWords(app: AppStore): Set<string> {
  const known = new Set(words.filter((w) => app.learner.items[itemId('word', w.id)]).map((w) => w.id));
  for (const l of catalog.all) if ((app.learner.vocab[l.id]?.passes ?? 0) > 0) for (const id of l.wordIds) known.add(id);
  return known;
}

export function exerciseContext(app: AppStore, rng: () => number = Math.random): ExerciseContext {
  return { words: wordMap, sentencesWith, known: knownWords(app), hasImage, rng };
}

/** Nächster Durchgang einer Lektion */
export function lessonRound(app: AppStore, lesson: VocabLesson, now = new Date()): { pass: number; exercises: Exercise[] } | null {
  const st = lessonStatus(lesson, app.learner, now);
  if (st.next === null) return null;
  const introduce = new Set(lesson.wordIds.filter((id) => !app.learner.items[itemId('word', id)]));
  return {
    pass: st.next,
    exercises: learnRound({ wordIds: lesson.wordIds, pass: st.next, introduce, allowGroup: !!lesson.theme }, exerciseContext(app)),
  };
}

export function reviewExercises(app: AppStore, wordIds: readonly string[], mode: ReviewMode): Exercise[] {
  return reviewRound(wordIds.filter((id) => getWord(id)), mode, exerciseContext(app));
}

export function today(app: AppStore, mode: TodayMode, now = new Date()): TodayPlan {
  const spent = Math.floor(app.secondsToday / 60);
  return planToday({
    now,
    mode,
    minutes: Math.max(5, app.settings.minutesPerDay - spent),
    words,
    order: stageLessons,
    themes: catalog.themes,
    state: app.learner,
    scheduler: app.scheduler,
  });
}

export const allDueWords = (app: AppStore, now = new Date()): string[] => dueWords(words, app.learner, app.scheduler, now);

export const problemWords = (app: AppStore): string[] =>
  words.filter((w) => {
    const p = app.learner.items[itemId('word', w.id)];
    return p && app.scheduler.isProblem(p.card);
  }).map((w) => w.id);

export const learnedIn = (app: AppStore, lesson: VocabLesson): string[] => lesson.wordIds.filter((id) => app.learner.items[itemId('word', id)]);

export interface RoundSpec {
  title: string;
  items: RoundItem[];
  lesson?: VocabLesson;
  pass?: number;
  fallback: string;
}

const REVIEW_TITLE: Record<ReviewMode, string> = { solo: 'Wiederholen · solo', sentences: 'Wiederholen · in Sätzen', mixed: 'Wiederholen' };
const asMode = (m: string | undefined): ReviewMode => (m === 'solo' || m === 'sentences' ? m : 'mixed');
const isTodayMode = (m: string | undefined): m is TodayMode => m === 'recommended' || m === 'new' || m === 'solo' || m === 'sentences';

/** Durchgang einer Lektion; bei der Pronomen-Lektion steht die Übersichtstabelle vorne */
function learnItems(app: AppStore, lesson: VocabLesson): { pass: number; items: RoundItem[] } | null {
  const r = lessonRound(app, lesson);
  if (!r) return null;
  const items: RoundItem[] = lesson.theme === 'pronouns' ? [{ kind: 'pronounTable', wordId: '' }, ...r.exercises] : r.exercises;
  return { pass: r.pass, items };
}

/**
 * Stellt eine Runde nach der Route zusammen:
 *   learn/<lektion> · review/<lektion>/<solo|sentences> · due/<modus> · problems/<modus> · today/<modus>
 */
export function roundFor(app: AppStore, kind: string, a?: string, b?: string): RoundSpec | null {
  if (kind === 'learn' || kind === 'review') {
    const lesson = a ? getVocabLesson(a) : undefined;
    if (!lesson) return null;
    if (kind === 'learn') {
      const r = learnItems(app, lesson);
      return r && { title: lesson.title, items: r.items, lesson, pass: r.pass, fallback: '/words' };
    }
    const mode = asMode(b);
    return { title: `${lesson.title} · ${REVIEW_TITLE[mode]}`, items: reviewExercises(app, lesson.wordIds, mode), fallback: '/words' };
  }
  if (kind === 'due' || kind === 'problems') {
    const mode = asMode(a);
    const ids = kind === 'due' ? allDueWords(app) : problemWords(app);
    return { title: `${kind === 'due' ? 'Fälliges' : 'Problemwörter'} · ${REVIEW_TITLE[mode]}`, items: reviewExercises(app, ids, mode), fallback: '/words' };
  }
  if (kind === 'today') {
    const mode: TodayMode = isTodayMode(a) ? a : 'recommended';
    const plan = today(app, mode);
    const lessonPart = plan.lesson ? learnItems(app, plan.lesson.lesson) : null;
    const reviewMode: ReviewMode = mode === 'solo' || mode === 'sentences' ? mode : 'mixed';
    const items: RoundItem[] = [
      ...(lessonPart?.items ?? []),
      ...reviewExercises(app, plan.reviewWordIds, reviewMode),
      ...plan.letterIds.map((letterId) => ({ kind: 'letter' as const, wordId: '' as const, letterId })),
      ...plan.grammarIds.map((lessonId) => ({ kind: 'grammar' as const, wordId: '' as const, lessonId })),
    ];
    return {
      title: 'Heute lernen',
      items,
      ...(plan.lesson && lessonPart ? { lesson: plan.lesson.lesson, pass: lessonPart.pass } : {}),
      fallback: '/',
    };
  }
  return null;
}

export const TODAY_MODES: { id: TodayMode; title: string; text: string }[] = [
  { id: 'recommended', title: 'Empfohlen', text: 'nächster Durchgang und fällige Wiederholungen' },
  { id: 'new', title: 'Nur Neues', text: 'nächster Durchgang einer Lektion' },
  { id: 'solo', title: 'Nur wiederholen · solo', text: 'fällige Wörter einzeln' },
  { id: 'sentences', title: 'Nur wiederholen · in Sätzen', text: 'fällige Wörter in Sätzen' },
];
