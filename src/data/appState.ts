// Gespeicherter Gesamtzustand der App: Lernstand + Einstellungen. Versioniert, damit spätere
// Änderungen am Format alte Speicherstände und Backups weiter lesen können.
import type { LearnerState } from '../domain/model';

export const STATE_VERSION = 2;

export interface Settings {
  /** Zeitbudget pro Tag in Minuten */
  minutesPerDay: number;
  /** gewünschte Merk-Wahrscheinlichkeit (FSRS request_retention) */
  retention: number;
  /** Koukos anzeigen */
  mascot: boolean;
  /** Sprechtempo der Vorlese-Stimme (0.6–1.2) */
  speechRate: number;
  /** Tagesziel im Konjugations-Training (Abfragen) */
  conjugationGoal: number;
}

export interface AppState {
  version: number;
  createdAt: string;
  onboarded: boolean;
  /** wann zuletzt ein Backup exportiert wurde (für die Erinnerung) */
  lastBackupAt?: string;
  settings: Settings;
  learner: LearnerState;
}

export const defaultSettings: Settings = {
  minutesPerDay: 20,
  retention: 0.9,
  mascot: true,
  speechRate: 0.9,
  conjugationGoal: 50,
};

export const CONJUGATION_GOALS = [25, 50, 100] as const;

export function emptyLearner(): LearnerState {
  return {
    items: {},
    lessons: {},
    history: [],
    vocab: {},
    mnemonics: {},
    conjugation: { verbs: {}, tenses: {}, stats: {}, day: { day: '', count: 0 } },
    match: {},
  };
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

  const learner = raw.learner;
  if (!isObject(learner) || !isObject(learner.items) || !isObject(learner.lessons) || !Array.isArray(learner.history)) {
    throw new StateFormatError('Der Lernstand fehlt oder ist beschädigt.');
  }
  // Version 2: Wörter lernt man jetzt in Lektionen mit Durchgängen. Der alte Wort-Fortschritt wird zurückgesetzt,
  // Alphabet und Grammatik bleiben.
  if (version < 2) {
    learner.items = Object.fromEntries(Object.entries(learner.items).filter(([key]) => !key.startsWith('word:')));
  }
  const empty = emptyLearner();
  const conj = isObject(learner.conjugation) ? learner.conjugation : {};
  learner.vocab = isObject(learner.vocab) ? learner.vocab : empty.vocab;
  learner.mnemonics = isObject(learner.mnemonics) ? learner.mnemonics : empty.mnemonics;
  // Das Memory aus 1.1.0 wurde durch „Zuordnen“ ersetzt; seine Bestwerte passen nicht mehr
  delete learner.memory;
  learner.match = isObject(learner.match) ? learner.match : empty.match;
  learner.conjugation = {
    verbs: isObject(conj.verbs) ? conj.verbs : {},
    tenses: isObject(conj.tenses) ? conj.tenses : {},
    stats: isObject(conj.stats) ? conj.stats : {},
    day: isObject(conj.day) && typeof conj.day.day === 'string' && typeof conj.day.count === 'number' ? conj.day : empty.conjugation.day,
  };
  for (const [key, p] of Object.entries(learner.items as Record<string, unknown>)) {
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
    conjugationGoal: CONJUGATION_GOALS.includes(s.conjugationGoal as 25) ? (s.conjugationGoal as number) : defaultSettings.conjugationGoal,
  };
  return {
    version: STATE_VERSION,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
    onboarded: raw.onboarded === true,
    ...(typeof raw.lastBackupAt === 'string' ? { lastBackupAt: raw.lastBackupAt } : {}),
    settings,
    learner: learner as unknown as LearnerState,
  };
}
