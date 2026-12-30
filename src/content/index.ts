// Zentraler Zugang zu allen Lerninhalten. UI und Stores importieren nur von hier.
import type { AreaId, LessonMeta, Sentence, Word } from '../domain/model';
import { alphabetLessons, letters } from './alphabet';
import { grammarLessons } from './grammar';
import { familySituations, familyTasks, media, shadowLessons } from './practice';
import generatedSentences from './generated/sentences.json';
import generatedWords from './generated/words.json';
import { sentences as starterSentences } from './sentences';
import { soundSets } from './sounds';
import { words as starterWords } from './words';
import type { Letter } from './types';

export * from './types';
export * from './verbs';
export { LETTER_KINDS, letterHighlight, letterKind, lettersInOrder, type LetterHighlight, type LetterKind } from './alphabet';
export { hasImage, imageOf } from './images';
export { PRONOUN_TABLE, PRONOUN_WORDS } from './pronouns';

// Starter-Inhalt (von Hand) plus Inhalt aus der Pipeline (pipeline/build.py, Tatoeba + Wiktionary).
// Die Pipeline-Wörter kommen nach den Starter-Wörtern, in i+1-Reihenfolge.
type GeneratedWord = Omit<Word, 'rank'> & { order: number };
const words: Word[] = [
  ...starterWords,
  ...(generatedWords as GeneratedWord[]).map(({ order, ...w }) => ({ ...w, rank: starterWords.length + order + 1 })),
];
const sentences: Sentence[] = [...starterSentences, ...(generatedSentences as Sentence[])];

export { alphabetLessons, letters, grammarLessons, familySituations, familyTasks, media, shadowLessons, sentences, soundSets, words };

/** Wörter pro Wortstufe (im Konzept 100; im Starter-Inhalt kleiner, damit Stufen erreichbar sind) */
export const STAGE_SIZE = 25;

/** Alle Lektionen, die in Übersichten erscheinen, je Bereich in Anzeigereihenfolge */
export const lessonsByArea: Record<Exclude<AreaId, 'words' | 'listening' | 'verbs'>, readonly LessonMeta[]> = {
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
