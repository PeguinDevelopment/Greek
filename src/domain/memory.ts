// Alphabet-Memory (KONZEPT.md, Abschnitt 4.2): Karten aufdecken und Paare finden. Freies Training,
// verändert keine Wiederholungsabstände. Gespeichert wird nur die beste Runde je Einstellung.
import type { Letter } from '../content/types';
import type { LearnerState } from './model';

export type PairType = 'case' | 'sound' | 'word';
export const PAIR_SIZES = [4, 6, 8] as const;

export interface MemoryCard {
  /** eindeutig im Spiel */
  key: string;
  letterId: string;
  face: 'upper' | 'lower' | 'sound' | 'word';
  text: string;
  /** wird beim Aufdecken vorgelesen */
  speak: string;
}

const shuffled = <T,>(a: readonly T[], rng: () => number) => a.map((x) => [rng(), x] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1]);

/**
 * Stellt ein Spiel zusammen. Bei „Laut“-Paaren darf jeder Laut nur einmal vorkommen (η, ι, υ klingen gleich),
 * bei „Beispielwort“-Paaren jedes Wort nur einmal.
 */
export function buildDeck(letters: readonly Letter[], type: PairType, pairs: number, rng: () => number): MemoryCard[] {
  const chosen: Letter[] = [];
  const used = new Set<string>();
  for (const l of shuffled(letters, rng)) {
    if (chosen.length >= pairs) break;
    const key = type === 'sound' ? l.short : type === 'word' ? l.example.gr : l.id;
    if (used.has(key)) continue;
    // Groß/klein: Paare, die gleich aussehen (ο/Ο …), sind trotzdem erlaubt – man erkennt sie an der Größe
    used.add(key);
    chosen.push(l);
  }
  const cards: MemoryCard[] = chosen.flatMap((l) => {
    const letter: MemoryCard = { key: `${l.id}-a`, letterId: l.id, face: type === 'case' ? 'upper' : 'lower', text: type === 'case' ? l.upper : l.id, speak: l.sample };
    const other: MemoryCard =
      type === 'case'
        ? { key: `${l.id}-b`, letterId: l.id, face: 'lower', text: l.id, speak: l.sample }
        : type === 'sound'
          ? { key: `${l.id}-b`, letterId: l.id, face: 'sound', text: l.short, speak: l.sample }
          : { key: `${l.id}-b`, letterId: l.id, face: 'word', text: l.example.gr, speak: l.example.gr };
    return [letter, other];
  });
  return shuffled(cards, rng);
}

export const isPair = (a: MemoryCard, b: MemoryCard): boolean => a.letterId === b.letterId && a.key !== b.key;

export const settingKey = (type: PairType, pairs: number, selection: string) => `${type}|${pairs}|${selection}`;

/** Beste Runde merken: weniger Züge zählen mehr, bei Gleichstand die schnellere Zeit */
export function recordBest(state: LearnerState, key: string, moves: number, seconds: number): { state: LearnerState; best: boolean } {
  const prev = state.memory[key];
  const best = !prev || moves < prev.moves || (moves === prev.moves && seconds < prev.seconds);
  if (!best) return { state, best: false };
  return { state: { ...state, memory: { ...state.memory, [key]: { moves, seconds } } }, best: true };
}
