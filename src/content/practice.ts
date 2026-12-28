import type { FamilySituation, FamilyTask, MediaItem, ShadowLesson } from './types';

// ───────────── Nachsprechen (Shadowing) ─────────────
// Sätze aus sentences.ts; die IDs prüft tests/content.test.ts.
export const shadowLessons: ShadowLesson[] = [
  {
    id: 'n1', area: 'shadowing', title: 'Erste Sätze', subtitle: 'Begrüßen und Danken', prereqs: [{ kind: 'lesson', id: 'a1' }],
    intro: 'Hör zu, sprich gleichzeitig mit und vergleiche deine Tonhöhe mit der Vorlage.',
    sentenceIds: ['s006', 's011', 's014', 's018', 's022'],
  },
  {
    id: 'n2', area: 'shadowing', title: 'Fragen', subtitle: 'die Stimme geht hoch', prereqs: [{ kind: 'lesson', id: 'n1' }, { kind: 'lesson', id: 'l4' }],
    intro: 'Bei Ja-Nein-Fragen steigt die Stimme auf der letzten betonten Silbe – und fällt danach kurz.',
    sentenceIds: ['s028', 's040', 's060', 's078', 's129'],
  },
  {
    id: 'n3', area: 'shadowing', title: 'Zu Hause', subtitle: 'Sätze für den Alltag', prereqs: [{ kind: 'lesson', id: 'n1' }, { kind: 'wordStage', stage: 2 }],
    intro: 'Längere Sätze in normalem Tempo. Achte auf die gleichmäßigen Silben.',
    sentenceIds: ['s050', 's087', 's092', 's099', 's147'],
  },
];

// ───────────── Zuhören (externe Angebote, nur Links) ─────────────
export const media: MediaItem[] = [
  { id: 'easy-greek', title: 'Easy Greek (YouTube)', kind: 'youtube', description: 'Straßeninterviews in Athen mit griechischen und englischen Untertiteln.', url: 'https://www.youtube.com/@EasyGreek', fromWords: 200, tags: ['Alltag', 'Untertitel'] },
  { id: 'easy-greek-podcast', title: 'Easy Greek Podcast', kind: 'podcast', description: 'Gespräche über Alltag und Kultur, langsam und deutlich gesprochen.', url: 'https://www.easygreek.fm/', fromWords: 500, tags: ['Gespräch', 'langsam'] },
  { id: 'greekpod101', title: 'GreekPod101 (YouTube)', kind: 'youtube', description: 'Kurze Lernvideos zu Aussprache, Wörtern und Wendungen.', url: 'https://www.youtube.com/@GreekPod101', fromWords: 0, tags: ['Einsteiger', 'Aussprache'] },
  { id: 'ert-news', title: 'ΕΡΤ Ειδήσεις', kind: 'youtube', description: 'Nachrichten des griechischen Rundfunks – deutliches Standardgriechisch.', url: 'https://www.youtube.com/results?search_query=%CE%95%CE%A1%CE%A4+%CE%B5%CE%B9%CE%B4%CE%AE%CF%83%CE%B5%CE%B9%CF%82', fromWords: 1500, tags: ['Nachrichten', 'Standard'] },
  { id: 'ert-thessaloniki', title: 'ΕΡΤ3 Thessaloniki', kind: 'youtube', description: 'Regionalprogramm aus Thessaloniki: so klingt es im Norden.', url: 'https://www.youtube.com/results?search_query=%CE%95%CE%A1%CE%A43+%CE%98%CE%B5%CF%83%CF%83%CE%B1%CE%BB%CE%BF%CE%BD%CE%AF%CE%BA%CE%B7', fromWords: 1500, tags: ['Norden', 'Regional'] },
];

// ───────────── Mit der Familie sprechen ─────────────
export const familySituations: FamilySituation[] = [
  {
    id: 'f1', area: 'family', title: 'Begrüßung', subtitle: 'beim Ankommen', prereqs: [{ kind: 'wordStage', stage: 1 }],
    intro: 'Ihr kommt an, die Familie öffnet die Tür.',
    lines: [
      { who: 'familie', gr: 'Γεια σου! Τι κάνεις;', de: 'Hallo! Wie geht’s?' },
      { who: 'du', gr: 'Καλά, ευχαριστώ. Εσύ;', de: 'Gut, danke. Und dir?' },
      { who: 'familie', gr: 'Καλά, καλά! Έλα, έλα!', de: 'Gut, gut! Komm rein!' },
    ],
  },
  {
    id: 'f2', area: 'family', title: 'Am Tisch', subtitle: 'Essen und Trinken', prereqs: [{ kind: 'wordStage', stage: 2 }],
    intro: 'Es gibt Essen – und es wird nachgefragt.',
    lines: [
      { who: 'familie', gr: 'Θέλεις να φας;', de: 'Möchtest du essen?' },
      { who: 'du', gr: 'Ναι, ευχαριστώ!', de: 'Ja, danke!' },
      { who: 'familie', gr: 'Σου αρέσει;', de: 'Schmeckt’s dir?' },
      { who: 'du', gr: 'Πολύ νόστιμο!', de: 'Sehr lecker!' },
      { who: 'familie', gr: 'Θέλεις κι άλλο;', de: 'Möchtest du noch mehr?' },
      { who: 'du', gr: 'Όχι, ευχαριστώ. Είμαι καλά.', de: 'Nein, danke. Ich bin satt.' },
    ],
  },
  {
    id: 'f3', area: 'family', title: 'Sprechen üben', subtitle: 'wenn du etwas nicht verstehst', prereqs: [{ kind: 'wordStage', stage: 2 }],
    intro: 'Sätze, die dir helfen, im Gespräch zu bleiben.',
    lines: [
      { who: 'familie', gr: 'Μιλάς ελληνικά;', de: 'Sprichst du Griechisch?' },
      { who: 'du', gr: 'Λίγο. Μιλάω λίγο ελληνικά.', de: 'Ein bisschen. Ich spreche ein bisschen Griechisch.' },
      { who: 'du', gr: 'Πιο σιγά, παρακαλώ.', de: 'Langsamer, bitte.' },
      { who: 'du', gr: 'Πώς το λες στα ελληνικά;', de: 'Wie sagt man das auf Griechisch?' },
    ],
  },
];

export const familyTasks: FamilyTask[] = [
  { gr: 'Καλημέρα!', de: 'Sag morgens „Guten Morgen“ auf Griechisch.', fromWords: 0 },
  { gr: 'Σ’ αγαπώ.', de: 'Sag deinem Partner „Ich liebe dich“.', fromWords: 50 },
  { gr: 'Πολύ νόστιμο!', de: 'Lob das Essen auf Griechisch.', fromWords: 45 },
  { gr: 'Πώς το λες στα ελληνικά;', de: 'Frag nach einem Wort, das du nicht kennst.', fromWords: 45 },
  { gr: 'Χρόνια πολλά!', de: 'Gratuliere zum Geburtstag oder Namenstag.', fromWords: 0 },
  { gr: 'Θα σε δω αύριο.', de: 'Verabschiede dich bis morgen.', fromWords: 55 },
];
