// Gespeicherter Gesamtzustand der App: Lernstand + Einstellungen. Versioniert, damit spätere
// Änderungen am Format alte Speicherstände und Backups weiter lesen können.
import type { LearnerState } from '../domain/model';

export const STATE_VERSION = 1;

export interface Settings {
  /** Zeitbudget pro Tag in Minuten */
  minutesPerDay: number;
  /** gewünschte Merk-Wahrscheinlichkeit (FSRS request_retention) */
  retention: number;
  /** Koukos anzeigen */
  mascot: boolean;
  /** Sprechtempo der Vorlese-Stimme (0.6–1.2) */
  speechRate: number;
  /** Griechische Texte zusätzlich in Lautschrift zeigen (Lesehilfe am Anfang) */
  showHints: boolean;
}

export interface AppState {
  version: number;
  createdAt: string;
  onboarded: boolean;
  settings: Settings;
  learner: LearnerState;
}

export const defaultSettings: Settings = {
  minutesPerDay: 20,
  retention: 0.9,
  mascot: true,
  speechRate: 0.9,
  showHints: true,
};

export function emptyLearner(): LearnerState {
  return { items: {}, lessons: {}, history: [] };
}

export function defaultState(now = new Date()): AppState {
  return { version: STATE_VERSION, createdAt: now.toISOString(), onboarded: false, settings: { ...defaultSettings }, learner: emptyLearner() };
}

export class StateFormatError extends Error {}

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const clamp = (x: unknown, min: number, max: number, fallback: number) =>
  typeof x === 'number' && Number.isFinite(x) ? Math.min(max, Math.max(min, x)) : fallback;

/** Liest einen gespeicherten oder importierten Zustand, bringt ihn auf die aktuelle Version und prüft ihn. */
export function migrate(raw: unknown): AppState {
  if (!isObject(raw)) throw new StateFormatError('Kein gültiger Speicherstand.');
  const version = typeof raw.version === 'number' ? raw.version : 0;
  if (version > STATE_VERSION) throw new StateFormatError('Der Speicherstand stammt aus einer neueren App-Version.');

  // Künftige Migrationen hier anhängen: if (version < 2) { … }

  const learner = raw.learner;
  if (!isObject(learner) || !isObject(learner.items) || !isObject(learner.lessons) || !Array.isArray(learner.history)) {
    throw new StateFormatError('Der Lernstand fehlt oder ist beschädigt.');
  }
  for (const [key, p] of Object.entries(learner.items)) {
    if (!/^(word|letter|grammar):/.test(key) || !isObject(p) || !isObject(p.card) || typeof p.card.due !== 'string') {
      throw new StateFormatError(`Ungültiger Eintrag: ${key}`);
    }
  }
  const s = isObject(raw.settings) ? raw.settings : {};
  const settings: Settings = {
    minutesPerDay: clamp(s.minutesPerDay, 5, 120, defaultSettings.minutesPerDay),
    retention: clamp(s.retention, 0.8, 0.97, defaultSettings.retention),
    mascot: typeof s.mascot === 'boolean' ? s.mascot : defaultSettings.mascot,
    speechRate: clamp(s.speechRate, 0.6, 1.2, defaultSettings.speechRate),
    showHints: typeof s.showHints === 'boolean' ? s.showHints : defaultSettings.showHints,
  };
  return {
    version: STATE_VERSION,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
    onboarded: raw.onboarded === true,
    settings,
    learner: learner as unknown as LearnerState,
  };
}
