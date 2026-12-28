// Zentraler Zugang zu allen Lerninhalten. UI und Stores importieren nur von hier.
import type { AreaId, LessonMeta, Sentence, Word } from '../domain/model';
import { alphabetLessons, letters } from './alphabet';
import { grammarLessons } from './grammar';
import { familySituations, familyTasks, media, shadowLessons } from './practice';
import { sentences } from './sentences';
import { soundSets } from './sounds';
import { words } from './words';
import type { Letter } from './types';

export * from './types';
export { alphabetLessons, letters, grammarLessons, familySituations, familyTasks, media, shadowLessons, sentences, soundSets, words };

/** Wörter pro Wortstufe (im Konzept 100; im Starter-Inhalt kleiner, damit Stufen erreichbar sind) */
export const STAGE_SIZE = 25;

/** Alle Lektionen, die in Übersichten erscheinen, je Bereich in Anzeigereihenfolge */
export const lessonsByArea: Record<Exclude<AreaId, 'words' | 'listening'>, readonly LessonMeta[]> = {
  alphabet: alphabetLessons,
  grammar: grammarLessons,
  sounds: soundSets,
  shadowing: shadowLessons,
  family: familySituations,
};

export const allLessons: readonly LessonMeta[] = Object.values(lessonsByArea).flat();

const wordById = new Map(words.map((w) => [w.id, w]));
const sentenceById = new Map(sentences.map((s) => [s.id, s]));
const lessonById = new Map(allLessons.map((l) => [l.id, l]));
const letterById = new Map(letters.map((l) => [l.id, l]));

export const getWord = (id: string): Word | undefined => wordById.get(id);
export const getSentence = (id: string): Sentence | undefined => sentenceById.get(id);
export const getLesson = (id: string): LessonMeta | undefined => lessonById.get(id);
export const getLetter = (id: string): Letter | undefined => letterById.get(id);

/** Sätze, in denen ein Wort vorkommt (für die Wortansicht) */
export const sentencesWith = (wordId: string): Sentence[] => sentences.filter((s) => s.lemmas.includes(wordId));
