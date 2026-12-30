// Buchstaben zuordnen (KONZEPT.md, Abschnitt 4.2): links Buchstaben bzw. Namen, rechts Laute bzw. Namen, alles offen.
// Man tippt zwei zusammengehörige Karten an. Freies Training, verändert keine Wiederholungsabstände.
// Gespeichert wird nur die beste Runde je Einstellung.
import type { Letter } from '../content/types';
import type { LearnerState } from './model';

/** sound: Buchstabe ↔ Laut · name: Buchstabe ↔ Name · nameSound: Name ↔ Laut (alfa → a) */
export type MatchType = 'sound' | 'name' | 'nameSound';
export const MATCH_SIZES = [4, 6, 8] as const;

export interface MatchCard {
  letterId: string;
  text: string;
  /** Laut- oder Namenskarte (für die Schrift: lateinisch statt griechisch) */
  latin: boolean;
}

export interface MatchRound {
  left: MatchCard[];
  right: MatchCard[];
}

const shuffled = <T,>(a: readonly T[], rng: () => number) => a.map((x) => [rng(), x] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
const capitalized = (s: string) => s.charAt(0).toLocaleUpperCase('de') + s.slice(1);

/** Welche Buchstaben bei dieser Art mitspielen können (Namen gibt es nur für die 24 Einzelbuchstaben) */
export const canPlay = (l: Letter, type: MatchType): boolean => type === 'sound' || !!l.name;

/**
 * Stellt eine Runde zusammen. Jeder Laut kommt nur einmal vor (η, ι, υ klingen alle wie „i“),
 * damit jede Zuordnung eindeutig ist.
 */
export function buildRound(letters: readonly Letter[], type: MatchType, pairs: number, rng: () => number): MatchRound {
  const chosen: Letter[] = [];
  const usedSounds = new Set<string>();
  for (const l of shuffled(letters.filter((x) => canPlay(x, type)), rng)) {
    if (chosen.length >= pairs) break;
    if (type !== 'name') {
      if (usedSounds.has(l.short)) continue;
      usedSounds.add(l.short);
    }
    chosen.push(l);
  }
  const letterCard = (l: Letter): MatchCard => ({ letterId: l.id, text: l.id.length > 1 ? l.id : `${l.upper} ${l.id}`, latin: false });
  const nameCard = (l: Letter): MatchCard => ({ letterId: l.id, text: capitalized(l.name!), latin: true });
  const soundCard = (l: Letter): MatchCard => ({ letterId: l.id, text: l.short, latin: true });
  const left = chosen.map(type === 'nameSound' ? nameCard : letterCard);
  const right = chosen.map(type === 'name' ? nameCard : soundCard);
  return { left: shuffled(left, rng), right: shuffled(right, rng) };
}

export const settingKey = (type: MatchType, pairs: number, selection: string) => `${type}|${pairs}|${selection}`;

/** Beste Runde merken: weniger Fehler zählen mehr, bei Gleichstand die schnellere Zeit */
export function recordBest(state: LearnerState, key: string, mistakes: number, seconds: number): { state: LearnerState; best: boolean } {
  const prev = state.match[key];
  const best = !prev || mistakes < prev.mistakes || (mistakes === prev.mistakes && seconds < prev.seconds);
  if (!best) return { state, best: false };
  return { state: { ...state, match: { ...state.match, [key]: { mistakes, seconds } } }, best: true };
}
