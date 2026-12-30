// Datenformate der Lerninhalte. Texte dürfen eine kleine Auszeichnung enthalten (siehe ui/components/Rich.svelte):
//   **fett**   _kursiv_   [m|τον] [f|την] [n|το] (Genus-Farbe)   [hl|γράφω] (hervorgehoben)   [st|λέ] (betonte Silbe)
import type { LessonMeta } from '../domain/model';

// ───────────── Alphabet ─────────────
export interface Letter {
  /** kleingeschrieben, z. B. „ρ“ oder „ου“ */
  id: string;
  upper: string;
  /** wie es klingt, auf Deutsch beschrieben */
  sound: string;
  /** Laut in Kurzform, z. B. „th (think)“ (Übersicht, Memory) */
  short: string;
  /** kurzer Text, der den Laut hörbar macht: Vokal allein, Konsonant mit α (θα), sonst ein Beispielwort */
  sample: string;
  /** Name in Umschrift, z. B. „alfa“ */
  name?: string;
  /** Name auf Griechisch, z. B. „άλφα“ (nur Einzelbuchstaben) */
  nameGr?: string;
  example: { gr: string; de: string };
  /** Warnhinweis bei falschen Freunden */
  warning?: string;
}

export interface ReadWord {
  gr: string;
  de: string;
  /** Silben mit betonter Silbe in Großbuchstaben, z. B. „ti-LE-fo-no“ */
  syllables: string;
}

export interface AlphabetLesson extends LessonMeta {
  area: 'alphabet';
  intro: string;
  letters: string[];
  read: ReadWord[];
  info?: { title: string; text: string; chips?: string[] };
}

// ───────────── Grammatik ─────────────
export type Block =
  | { type: 'p'; text: string }
  | { type: 'table'; head: string[]; rows: string[][]; note?: string }
  | { type: 'example'; gr: string; de: string }
  | { type: 'timeline'; once: string; ongoing: string }
  | { type: 'tip'; text: string }
  | { type: 'link'; lessonId: string; label: string };

export interface CheckOption {
  label: string;
  sub?: string;
  /** Aspekt-Bild: Punkt (einmal) oder Linie (andauernd) */
  visual?: 'point' | 'line';
}

/** Hör-Check: Satz anhören, auf die Form achten, auswählen. */
export interface Check {
  audio: string;
  question: string;
  options: CheckOption[];
  answer: number;
  explain: string;
  /** Satz nach der Antwort zeigen (Standard: ja) */
  show?: boolean;
}

export interface Production {
  de: string;
  gr: string;
}

export interface GrammarLesson extends LessonMeta {
  area: 'grammar';
  blocks: Block[];
  checks: Check[];
  production: Production[];
}

// ───────────── Laute unterscheiden ─────────────
export type SoundItem =
  | { kind: 'pair'; a: { gr: string; de: string }; b: { gr: string; de: string } }
  | { kind: 'identify'; gr: string; de: string; options: string[]; answer: number }
  | { kind: 'spoken'; written: string; spoken: string; de: string }
  | { kind: 'north'; standard: string; north: string; de: string; explain: string };

export interface SoundSet extends LessonMeta {
  area: 'sounds';
  intro: string;
  items: SoundItem[];
}

// ───────────── Nachsprechen ─────────────
export interface ShadowLesson extends LessonMeta {
  area: 'shadowing';
  intro: string;
  sentenceIds: string[];
}

// ───────────── Zuhören ─────────────
export interface MediaItem {
  id: string;
  title: string;
  kind: 'podcast' | 'youtube';
  description: string;
  url: string;
  /** passt ab so vielen gelernten Wörtern */
  fromWords: number;
  tags: string[];
}

// ───────────── Mit der Familie sprechen ─────────────
export interface DialogLine {
  who: 'du' | 'familie';
  gr: string;
  de: string;
}

export interface FamilySituation extends LessonMeta {
  area: 'family';
  intro: string;
  lines: DialogLine[];
}

export interface FamilyTask {
  gr: string;
  de: string;
  /** ab so vielen gelernten Wörtern */
  fromWords: number;
}
