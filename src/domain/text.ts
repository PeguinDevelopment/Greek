// Zerlegt einen griechischen Satz in Wörter. Satzzeichen bleiben für die Anzeige erhalten.
// Griechisches Fragezeichen ist „;“, Apostroph (σ' αγαπώ) gehört zum Wort.

export interface Token {
  /** Wort ohne Satzzeichen, z. B. „καφέ“ */
  word: string;
  /** Text vor/nach dem Wort, z. B. „«“ oder „;“ */
  pre: string;
  post: string;
}

const PUNCT = /^([«"„(]*)(.*?)([.,;:!?»"“)…·]*)$/u;

export function tokenize(sentence: string): Token[] {
  return sentence
    .trim()
    .split(/\s+/u)
    .filter(Boolean)
    .map((raw) => {
      const m = PUNCT.exec(raw);
      return { pre: m?.[1] ?? '', word: m?.[2] ?? raw, post: m?.[3] ?? '' };
    });
}

/** Vergleichsform: klein, ohne Akzente (für Suche und Tests). */
export function fold(s: string): string {
  return s.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('el').replace(/ς/g, 'σ');
}

/** Lokaler Kalendertag als YYYY-MM-DD */
export function dayKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Text, wie er für Aufnahmen verglichen wird: Unicode-NFC, Leerzeichen vereinheitlicht. */
export function speechText(text: string): string {
  return text.normalize('NFC').replace(/\s+/g, ' ').trim();
}

/** Dateiname der Aufnahme zu einem Text: FNV-1a (32 Bit) über die UTF-8-Bytes, als 8 Hex-Zeichen.
 *  Muss mit pipeline/speech.py übereinstimmen. */
export function speechKey(text: string): string {
  let h = 0x811c9dc5;
  for (const b of new TextEncoder().encode(speechText(text))) {
    h ^= b;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}
