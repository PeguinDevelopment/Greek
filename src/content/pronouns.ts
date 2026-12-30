// Themen-Lektion „Alle Pronomen“: Übersichtstabelle (Person × Form) und die Wörter der Lektion.
// Ausnahme von der Regel „ähnliche Wörter nie zusammen“ (KONZEPT.md, Abschnitt 3.8).

export const PRONOUN_TABLE = {
  head: ['', 'betont', 'mich, dich … (kurz)', 'mein, dein … (kurz)'],
  rows: [
    ['ich', 'εγώ', 'με', 'μου'],
    ['du', 'εσύ', 'σε', 'σου'],
    ['er · sie · es', 'αυτός · αυτή · αυτό', 'τον · την · το', 'του · της · του'],
    ['wir', 'εμείς', 'μας', 'μας'],
    ['ihr · Sie', 'εσείς', 'σας', 'σας'],
    ['sie (Mz.)', 'αυτοί · αυτές · αυτά', 'τους · τις · τα', 'τους'],
  ],
  note: 'Die kurzen Formen stehen **vor** dem Verb (_σε ξέρω_ = ich kenne dich) und **hinter** dem Nomen (_το σπίτι μου_ = mein Haus).',
} as const;

/** Wörter der Lektion in Tabellenreihenfolge (Wort-IDs aus dem Wortschatz) */
export const PRONOUN_WORDS = [
  'ego', 'esy', 'aftos', 'emeis', 'eseis', 'aftoi',
  'me_pron', 'se_pron', 'ton_pron', 'tin', 'to_pron', 'mas', 'sas', 'tous', 'tis_pron', 'ta',
  'mou', 'sou', 'tou', 'tis',
] as const;
