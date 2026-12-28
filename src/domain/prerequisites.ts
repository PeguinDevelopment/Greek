// Voraussetzungen zwischen Lektionen und Bereichen. Weicher Hinweis statt Sperre:
// Eine Lektion kann immer gestartet werden, die App sagt nur, was vorher sinnvoll wäre.
import type { LessonMeta, Prerequisite } from './model';

export type LessonStatus = 'done' | 'recommended' | 'available' | 'missing';

export interface PrereqContext {
  isLessonDone(id: string): boolean;
  isStageDone(stage: number): boolean;
  /** gelernte Wörter insgesamt */
  learnedWords: number;
}

export function missingPrereqs(lesson: LessonMeta, ctx: PrereqContext): Prerequisite[] {
  return lesson.prereqs.filter((p) => (p.kind === 'lesson' ? !ctx.isLessonDone(p.id) : !ctx.isStageDone(p.stage)));
}

export interface LessonState {
  status: LessonStatus;
  missing: Prerequisite[];
}

/**
 * Status aller Lektionen eines Bereichs (in Übersichts-Reihenfolge).
 * Genau eine Lektion pro Bereich ist „empfohlen“: die erste offene Pflicht-Lektion ohne fehlende
 * Voraussetzungen. Grammatik wird erst empfohlen, wenn die gelernten Wörter sie brauchen.
 */
export function lessonStates(lessons: readonly LessonMeta[], ctx: PrereqContext): Map<string, LessonState> {
  const out = new Map<string, LessonState>();
  let recommended = false;
  for (const l of lessons) {
    const missing = missingPrereqs(l, ctx);
    let status: LessonStatus;
    if (ctx.isLessonDone(l.id)) status = 'done';
    else if (missing.length > 0) status = 'missing';
    else if (!recommended && !l.optional && (l.recommendAtWords ?? 0) <= ctx.learnedWords) {
      status = 'recommended';
      recommended = true;
    } else status = 'available';
    out.set(l.id, { status, missing });
  }
  return out;
}
