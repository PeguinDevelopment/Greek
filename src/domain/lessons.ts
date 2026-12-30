// Wortschatz-Lektionen: Jede Stufe wird in Lektionen mit 8–9 Wörtern geteilt (KONZEPT.md, Abschnitt 3).
// Dazu kommen Themen-Lektionen (alle Pronomen, Familie). Reine Funktionen, keine Abhängigkeit von der UI.
import { itemId, type LearnerState, type VocabProgress, type Word } from './model';
import { inStages, stageWords } from './progress';
import { dayKey } from './text';

export const PASSES = 4;
export const LESSON_SIZE = 8;

export interface VocabLesson {
  id: string;
  /** fortlaufende Nummer in der Übersicht (Stufen-Lektionen) */
  number?: number;
  title: string;
  stage?: number;
  theme?: 'pronouns' | 'family';
  wordIds: string[];
}

/** Aufteilung einer Stufe: 25 → 8, 8, 9 (größere Lektionen hinten) */
export function splitSizes(n: number, size = LESSON_SIZE): number[] {
  if (n <= size + 1) return n > 0 ? [n] : [];
  const k = Math.round(n / size);
  const base = Math.floor(n / k);
  const rest = n - base * k;
  return Array.from({ length: k }, (_, i) => base + (i >= k - rest ? 1 : 0));
}

/**
 * Teilt Wörter (in Lernreihenfolge) in Lektionen. Zwei Wörter derselben Gruppe sollen nicht in derselben Lektion
 * landen; dann wird mit dem nächsten passenden Wort aus einer anderen Lektion getauscht.
 */
export function splitWords(list: readonly Word[], size = LESSON_SIZE): Word[][] {
  const sizes = splitSizes(list.length, size);
  const out: Word[][] = [];
  let at = 0;
  for (const n of sizes) {
    out.push(list.slice(at, at + n));
    at += n;
  }
  const conflict = (lesson: Word[], w: Word, skip?: Word) => !!w.group && lesson.some((x) => x !== w && x !== skip && x.group === w.group);
  for (let i = 0; i < out.length; i++) {
    const lesson = out[i]!;
    for (let j = 0; j < lesson.length; j++) {
      const w = lesson[j]!;
      if (!conflict(lesson, w)) continue;
      // Tauschpartner in einer anderen Lektion suchen, der nirgends einen Konflikt erzeugt
      search: for (let k = 0; k < out.length; k++) {
        if (k === i) continue;
        const other = out[k]!;
        for (let m = 0; m < other.length; m++) {
          const x = other[m]!;
          if (!conflict(lesson, x, w) && !conflict(other, w, x)) {
            lesson[j] = x;
            other[m] = w;
            break search;
          }
        }
      }
    }
  }
  return out;
}

export interface LessonCatalog {
  stages: { stage: number; lessons: VocabLesson[] }[];
  themes: VocabLesson[];
  all: VocabLesson[];
}

export function buildLessons(words: readonly Word[], stageSize: number, pronounWordIds: readonly string[]): LessonCatalog {
  const regular = words.filter(inStages);
  const stageCount = Math.ceil(regular.length / stageSize);
  const stages: LessonCatalog['stages'] = [];
  let number = 0;
  for (let s = 1; s <= stageCount; s++) {
    const parts = splitWords(stageWords(words, s, stageSize));
    stages.push({
      stage: s,
      lessons: parts.map((part, i) => ({
        id: `w${s}-${i + 1}`,
        number: ++number,
        title: `Lektion ${number}`,
        stage: s,
        wordIds: part.map((w) => w.id),
      })),
    });
  }
  const byId = new Map(words.map((w) => [w.id, w]));
  const themes: VocabLesson[] = [
    { id: 'pronouns', title: 'Alle Pronomen', theme: 'pronouns', wordIds: pronounWordIds.filter((id) => byId.has(id)) },
  ];
  const family = words.filter((w) => w.family);
  splitWords(family).forEach((part, i, all) =>
    themes.push({ id: `family-${i + 1}`, title: all.length > 1 ? `Familie ${i + 1}` : 'Familie', theme: 'family', wordIds: part.map((w) => w.id) }),
  );
  return { stages, themes, all: [...themes, ...stages.flatMap((s) => s.lessons)] };
}

export interface LessonStatus {
  passes: number;
  /** nächster Durchgang 1–4, oder null, wenn alle erledigt sind */
  next: number | null;
  /** letzter Durchgang war heute: nächster wird erst ab morgen empfohlen */
  restToday: boolean;
  /** Wörter dieser Lektion, die man schon gelernt hat (auch aus anderen Lektionen) */
  learned: number;
  total: number;
  /** Fortschritt in Prozent: erledigte Durchgänge */
  percent: number;
}

export function lessonStatus(lesson: VocabLesson, state: LearnerState, now: Date): LessonStatus {
  const p: VocabProgress | undefined = state.vocab[lesson.id];
  const passes = Math.min(PASSES, p?.passes ?? 0);
  const learned = lesson.wordIds.filter((id) => state.items[itemId('word', id)]).length;
  return {
    passes,
    next: passes >= PASSES ? null : passes + 1,
    restToday: !!p && dayKey(new Date(p.lastPassAt)) === dayKey(now),
    learned,
    total: lesson.wordIds.length,
    percent: Math.round((passes / PASSES) * 100),
  };
}

/** Durchgang erledigt (höchstens 4) */
export function completePass(state: LearnerState, lessonId: string, now: Date): LearnerState {
  const prev = state.vocab[lessonId]?.passes ?? 0;
  return { ...state, vocab: { ...state.vocab, [lessonId]: { passes: Math.min(PASSES, prev + 1), lastPassAt: now.toISOString() } } };
}

/** Stufen-Test bestanden: alle Lektionen der Stufe gelten als sicher */
export function completeStageLessons(state: LearnerState, lessons: readonly VocabLesson[], now: Date): LearnerState {
  const vocab = { ...state.vocab };
  for (const l of lessons) vocab[l.id] = { passes: PASSES, lastPassAt: vocab[l.id]?.lastPassAt ?? now.toISOString() };
  return { ...state, vocab };
}
