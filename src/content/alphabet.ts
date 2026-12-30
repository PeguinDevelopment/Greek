import type { AlphabetLesson, Letter } from './types';

// Alle 24 Buchstaben plus Buchstabenkombinationen. Klangbeschreibung für Deutschsprachige.
export const letters: Letter[] = [
  // Lektion 1: wie im Deutschen
  { id: 'α', upper: 'Α', short: 'a', sample: 'α', name: 'alfa', nameGr: 'άλφα', sound: 'a', example: { gr: 'Αθήνα', de: 'Athen' } },
  { id: 'ε', upper: 'Ε', short: 'e', sample: 'ε', name: 'epsilon', nameGr: 'έψιλον', sound: 'e (offen, wie in „Bett“)', example: { gr: 'ελιά', de: 'Olive' } },
  { id: 'ι', upper: 'Ι', short: 'i', sample: 'ι', name: 'jota', nameGr: 'γιώτα', sound: 'i', example: { gr: 'Ιταλία', de: 'Italien' } },
  { id: 'ο', upper: 'Ο', short: 'o', sample: 'ο', name: 'omikron', nameGr: 'όμικρον', sound: 'o (offen, wie in „Post“)', example: { gr: 'όνομα', de: 'Name' } },
  { id: 'κ', upper: 'Κ', short: 'k', sample: 'κα', name: 'kapa', nameGr: 'κάπα', sound: 'k (ohne Hauch; vor e/i etwas weicher)', example: { gr: 'καφές', de: 'Kaffee' } },
  { id: 'μ', upper: 'Μ', short: 'm', sample: 'μα', name: 'mi', nameGr: 'μι', sound: 'm', example: { gr: 'μαμά', de: 'Mama' } },
  { id: 'τ', upper: 'Τ', short: 't', sample: 'τα', name: 'taf', nameGr: 'ταυ', sound: 't (ohne Hauch)', example: { gr: 'ταξί', de: 'Taxi' } },
  // Lektion 2: bekannt aus der Mathematik
  { id: 'γ', upper: 'Γ', short: 'gh / j', sample: 'γα', name: 'gama', nameGr: 'γάμμα', sound: 'vor a/o/u: stimmhaftes „ch“ · vor e/i: wie „j“', example: { gr: 'γάλα', de: 'Milch' } },
  { id: 'δ', upper: 'Δ', short: 'th (this)', sample: 'δα', name: 'delta', nameGr: 'δέλτα', sound: 'wie englisch „th“ in „this“ (stimmhaft)', example: { gr: 'δέκα', de: 'zehn' } },
  { id: 'θ', upper: 'Θ', short: 'th (think)', sample: 'θα', name: 'thita', nameGr: 'θήτα', sound: 'wie englisch „th“ in „think“ (stimmlos)', example: { gr: 'θέλω', de: 'ich will' } },
  { id: 'λ', upper: 'Λ', short: 'l', sample: 'λα', name: 'lamda', nameGr: 'λάμδα', sound: 'l', example: { gr: 'λεμόνι', de: 'Zitrone' } },
  { id: 'π', upper: 'Π', short: 'p', sample: 'πα', name: 'pi', nameGr: 'πι', sound: 'p (ohne Hauch)', example: { gr: 'πίτσα', de: 'Pizza' } },
  { id: 'σ', upper: 'Σ', short: 's', sample: 'σα', name: 'sigma', nameGr: 'σίγμα', sound: 's (stimmlos) · am Wortende ς', example: { gr: 'σπίτι', de: 'Haus' } },
  { id: 'φ', upper: 'Φ', short: 'f', sample: 'φα', name: 'fi', nameGr: 'φι', sound: 'f', example: { gr: 'φίλος', de: 'Freund' } },
  { id: 'ω', upper: 'Ω', short: 'o', sample: 'ω', name: 'omega', nameGr: 'ωμέγα', sound: 'o (genau wie ο)', example: { gr: 'ώρα', de: 'Stunde' } },
  { id: 'ξ', upper: 'Ξ', short: 'ks', sample: 'ξα', name: 'ksi', nameGr: 'ξι', sound: 'ks', example: { gr: 'ξέρω', de: 'ich weiß' } },
  { id: 'ψ', upper: 'Ψ', short: 'ps', sample: 'ψα', name: 'psi', nameGr: 'ψι', sound: 'ps', example: { gr: 'ψωμί', de: 'Brot' } },
  // Lektion 3: falsche Freunde
  { id: 'ρ', upper: 'Ρ', short: 'r', sample: 'ρα', name: 'ro', nameGr: 'ρο', sound: 'r (kurz mit der Zungenspitze gerollt)', example: { gr: 'Ρόδος', de: 'Rhodos' }, warning: 'Sieht aus wie P – ist aber ein R' },
  { id: 'η', upper: 'Η', short: 'i', sample: 'η', name: 'ita', nameGr: 'ήτα', sound: 'i', example: { gr: 'ήλιος', de: 'Sonne' }, warning: 'Sieht aus wie H – klingt aber wie i' },
  { id: 'ν', upper: 'Ν', short: 'n', sample: 'να', name: 'ni', nameGr: 'νι', sound: 'n', example: { gr: 'νερό', de: 'Wasser' }, warning: 'Klein sieht es aus wie v – ist aber ein n' },
  { id: 'υ', upper: 'Υ', short: 'i', sample: 'υ', name: 'ipsilon', nameGr: 'ύψιλον', sound: 'i', example: { gr: 'ύπνος', de: 'Schlaf' }, warning: 'Sieht aus wie Y oder u – klingt wie i' },
  { id: 'β', upper: 'Β', short: 'w', sample: 'βα', name: 'vita', nameGr: 'βήτα', sound: 'w (wie in „Wasser“)', example: { gr: 'βιβλίο', de: 'Buch' }, warning: 'Sieht aus wie B – klingt wie w' },
  { id: 'χ', upper: 'Χ', short: 'ch', sample: 'χα', name: 'chi', nameGr: 'χι', sound: 'ch (vor a/o/u wie in „ach“, vor e/i wie in „ich“)', example: { gr: 'χέρι', de: 'Hand' }, warning: 'Sieht aus wie X – klingt wie ch' },
  { id: 'ζ', upper: 'Ζ', short: 'summendes s', sample: 'ζα', name: 'zita', nameGr: 'ζήτα', sound: 'summendes s (wie in „Sonne“)', example: { gr: 'ζωή', de: 'Leben' }, warning: 'Kein „z“ wie in „Zahl“ – ein summendes s' },
  // Lektion 4: zwei Buchstaben, ein Laut
  { id: 'ου', upper: 'ΟΥ', short: 'u', sample: 'ου', sound: 'u', example: { gr: 'ουρανός', de: 'Himmel' } },
  { id: 'αι', upper: 'ΑΙ', short: 'e', sample: 'αι', sound: 'e', example: { gr: 'και', de: 'und' } },
  { id: 'ει', upper: 'ΕΙ', short: 'i', sample: 'ει', sound: 'i', example: { gr: 'είναι', de: 'ist' } },
  { id: 'οι', upper: 'ΟΙ', short: 'i', sample: 'οι', sound: 'i', example: { gr: 'οικογένεια', de: 'Familie' } },
  { id: 'υι', upper: 'ΥΙ', short: 'i', sample: 'υι', sound: 'i', example: { gr: 'υιός', de: 'Sohn (gehoben)' } },
  { id: 'μπ', upper: 'ΜΠ', short: 'b / mb', sample: 'μπα', sound: 'b (im Wort oft „mb“)', example: { gr: 'μπανάνα', de: 'Banane' } },
  { id: 'ντ', upper: 'ΝΤ', short: 'd / nd', sample: 'ντα', sound: 'd (im Wort oft „nd“)', example: { gr: 'ντομάτα', de: 'Tomate' } },
  { id: 'γκ', upper: 'ΓΚ', short: 'g / ng', sample: 'γκα', sound: 'g (im Wort oft „ng“)', example: { gr: 'γκαράζ', de: 'Garage' } },
  { id: 'γγ', upper: 'ΓΓ', short: 'ng', sample: 'άγγελος', sound: 'ng (wie in „Engel“)', example: { gr: 'Αγγλία', de: 'England' } },
  { id: 'τσ', upper: 'ΤΣ', short: 'ts', sample: 'τσα', sound: 'ts (wie „z“ in „Zahl“)', example: { gr: 'τσάι', de: 'Tee' } },
  { id: 'τζ', upper: 'ΤΖ', short: 'dsch', sample: 'τζα', sound: 'ds (wie in „Dschungel“, aber weicher)', example: { gr: 'τζατζίκι', de: 'Tsatsiki' } },
  // Lektion 5: αυ und ευ
  { id: 'αυ', upper: 'ΑΥ', short: 'aw / af', sample: 'αύριο', sound: 'aw – vor p, t, k, f, th, ch, s, ks, ps aber af', example: { gr: 'αύριο', de: 'morgen' } },
  { id: 'ευ', upper: 'ΕΥ', short: 'ew / ef', sample: 'ευχαριστώ', sound: 'ew – vor p, t, k, f, th, ch, s, ks, ps aber ef', example: { gr: 'ευχαριστώ', de: 'danke' } },
];

export const alphabetLessons: AlphabetLesson[] = [
  {
    id: 'a1', area: 'alphabet', title: 'Wie im Deutschen', subtitle: 'α ε ι ο κ μ τ', prereqs: [],
    intro: 'Diese sieben Buchstaben sehen aus und klingen wie im Deutschen. Ein guter Start!',
    letters: ['α', 'ε', 'ι', 'ο', 'κ', 'μ', 'τ'],
    read: [
      { gr: 'μαμά', de: 'Mama', syllables: 'ma-MA' },
      { gr: 'μάτι', de: 'Auge', syllables: 'MA-ti' },
      { gr: 'κάτι', de: 'etwas', syllables: 'KA-ti' },
      { gr: 'κότα', de: 'Huhn', syllables: 'KO-ta' },
      { gr: 'τότε', de: 'damals, dann', syllables: 'TO-te' },
    ],
    info: { title: 'Der kleine Strich', text: 'Der Akzent ´ zeigt die **betonte Silbe**. Er steht auf jedem Wort mit mehr als einer Silbe – eine große Hilfe beim Lesen!' },
  },
  {
    id: 'a2', area: 'alphabet', title: 'Aus der Mathematik', subtitle: 'γ δ θ λ π σ φ ω ξ ψ', prereqs: [{ kind: 'lesson', id: 'a1' }],
    intro: 'Viele kennst du aus Mathe und Physik. Neu sind vor allem die Laute von γ, δ und θ.',
    letters: ['γ', 'δ', 'θ', 'λ', 'π', 'σ', 'φ', 'ω', 'ξ', 'ψ'],
    read: [
      { gr: 'γάλα', de: 'Milch', syllables: 'GHA-la' },
      { gr: 'δέκα', de: 'zehn', syllables: 'DHE-ka' },
      { gr: 'θέλω', de: 'ich will', syllables: 'THE-lo' },
      { gr: 'ψωμί', de: 'Brot', syllables: 'pso-MI' },
      { gr: 'φίλος', de: 'Freund', syllables: 'FI-los' },
      { gr: 'ξέρω', de: 'ich weiß', syllables: 'KSE-ro' },
    ],
    info: { title: 'Zwei Formen von Sigma', text: 'Am Wortende schreibt man **ς**, sonst **σ**: _σπίτι_, aber _φίλος_.' },
  },
  {
    id: 'a3', area: 'alphabet', title: 'Falsche Freunde', subtitle: 'ρ η ν υ β χ ζ', prereqs: [{ kind: 'lesson', id: 'a2' }],
    intro: 'Diese Buchstaben sehen aus wie deutsche – klingen aber anders. Hier lohnt sich genaues Hinsehen.',
    letters: ['ρ', 'η', 'ν', 'υ', 'β', 'χ', 'ζ'],
    read: [
      { gr: 'Ρόδος', de: 'Rhodos', syllables: 'RO-dhos' },
      { gr: 'νερό', de: 'Wasser', syllables: 'ne-RO' },
      { gr: 'ήλιος', de: 'Sonne', syllables: 'I-li-os' },
      { gr: 'χέρι', de: 'Hand', syllables: 'CHE-ri' },
      { gr: 'βιβλίο', de: 'Buch', syllables: 'wi-WLI-o' },
      { gr: 'ζωή', de: 'Leben', syllables: 'so-I' },
    ],
  },
  {
    id: 'a4', area: 'alphabet', title: 'Zwei Buchstaben, ein Laut', subtitle: 'ου αι ει οι μπ ντ γκ τσ τζ', prereqs: [{ kind: 'lesson', id: 'a3' }],
    intro: 'Manche Laute schreibt man mit zwei Buchstaben. Die meisten kommen ständig vor.',
    letters: ['ου', 'αι', 'ει', 'οι', 'υι', 'μπ', 'ντ', 'γκ', 'γγ', 'τσ', 'τζ'],
    read: [
      { gr: 'ουρανός', de: 'Himmel', syllables: 'u-ra-NOS' },
      { gr: 'είναι', de: 'ist', syllables: 'I-ne' },
      { gr: 'μπανάνα', de: 'Banane', syllables: 'ba-NA-na' },
      { gr: 'ντομάτα', de: 'Tomate', syllables: 'do-MA-ta' },
      { gr: 'τσάι', de: 'Tee', syllables: 'TSA-i' },
      { gr: 'Αγγλία', de: 'England', syllables: 'ang-GLI-a' },
    ],
    info: {
      title: 'Gut zu wissen',
      text: 'Alle diese Schreibweisen klingen wie **i**. Lesen ist also leicht – welche man beim Schreiben nimmt, kommt später in einer Vertiefung.',
      chips: ['ι', 'η', 'υ', 'ει', 'οι', 'υι'],
    },
  },
  {
    id: 'a5', area: 'alphabet', title: 'αυ und ευ', subtitle: 'mal „aw“, mal „af“', prereqs: [{ kind: 'lesson', id: 'a4' }],
    intro: 'αυ und ευ klingen wie „aw/ew“ – vor stimmlosen Lauten (p, t, k, f, th, ch, s) aber wie „af/ef“.',
    letters: ['αυ', 'ευ'],
    read: [
      { gr: 'αύριο', de: 'morgen', syllables: 'AW-ri-o' },
      { gr: 'αυτός', de: 'er, dieser', syllables: 'af-TOS' },
      { gr: 'ευχαριστώ', de: 'danke', syllables: 'ef-cha-ri-STO' },
      { gr: 'Ευρώπη', de: 'Europa', syllables: 'ew-RO-pi' },
    ],
  },
  {
    id: 'a6', area: 'alphabet', title: 'Betonung', subtitle: 'πότε oder ποτέ?', prereqs: [{ kind: 'lesson', id: 'a1' }],
    intro: 'Die Betonung kann die Bedeutung ändern. Achte immer auf den Akzent!',
    letters: [],
    read: [
      { gr: 'πότε', de: 'wann?', syllables: 'PO-te' },
      { gr: 'ποτέ', de: 'nie', syllables: 'po-TE' },
      { gr: 'άλλα', de: 'andere', syllables: 'A-la' },
      { gr: 'αλλά', de: 'aber', syllables: 'a-LA' },
      { gr: 'γέρος', de: 'alter Mann', syllables: 'JE-ros' },
      { gr: 'γερός', de: 'kräftig', syllables: 'je-ROS' },
    ],
    info: { title: 'Griechisch ist silbenzählend', text: 'Unbetonte Silben werden **nicht verschluckt** wie im Deutschen – jede Silbe bekommt etwa gleich viel Zeit.' },
  },
  {
    id: 'a7', area: 'alphabet', title: 'Lesetraining', subtitle: 'Wörter, die du schon kennst', prereqs: [{ kind: 'lesson', id: 'a5' }, { kind: 'lesson', id: 'a6' }],
    intro: 'Diese Wörter verstehst du sofort – jetzt kannst du sie auch lesen.',
    letters: [],
    read: [
      { gr: 'ταξί', de: 'Taxi', syllables: 'ta-KSI' },
      { gr: 'καφές', de: 'Kaffee', syllables: 'ka-FES' },
      { gr: 'τηλέφωνο', de: 'Telefon', syllables: 'ti-LE-fo-no' },
      { gr: 'Ελλάδα', de: 'Griechenland', syllables: 'e-LA-dha' },
      { gr: 'μουσική', de: 'Musik', syllables: 'mu-si-KI' },
      { gr: 'σοκολάτα', de: 'Schokolade', syllables: 'so-ko-LA-ta' },
      { gr: 'μετρό', de: 'U-Bahn', syllables: 'me-TRO' },
    ],
  },
];

// ───────────── Arten (für die Übersicht und das Memory) ─────────────
export type LetterKind = 'same' | 'math' | 'false' | 'combo' | 'variable';

export const LETTER_KINDS: { id: LetterKind; title: string; lessonId: string }[] = [
  { id: 'same', title: 'wie im Deutschen', lessonId: 'a1' },
  { id: 'math', title: 'aus der Mathematik', lessonId: 'a2' },
  { id: 'false', title: 'falsche Freunde', lessonId: 'a3' },
  { id: 'combo', title: 'zwei Buchstaben, ein Laut', lessonId: 'a4' },
  { id: 'variable', title: 'klingt je nach Umgebung', lessonId: 'a5' },
];

/**
 * Hervorhebung in der Übersicht: nur was überrascht.
 * false = falscher Freund (sieht aus wie ein deutscher Buchstabe, klingt anders),
 * different = klingt ganz anders, als man es lesen würde. Alles andere bleibt neutral.
 */
export type LetterHighlight = 'false' | 'different';
const SOUNDS_DIFFERENT = new Set(['γ', 'δ', 'ου', 'αι', 'ει', 'οι', 'υι', 'μπ', 'ντ', 'γκ', 'γγ', 'τζ', 'αυ', 'ευ']);
export function letterHighlight(letterId: string): LetterHighlight | undefined {
  if (letterKind(letterId) === 'false') return 'false';
  return SOUNDS_DIFFERENT.has(letterId) ? 'different' : undefined;
}

/** Reihenfolge im griechischen Alphabet; Kombinationen stehen danach in der Reihenfolge der Lektionen */
const ALPHABET = 'αβγδεζηθικλμνξοπρστυφχψω';
export const lettersInOrder: Letter[] = [...letters].sort((a, b) => {
  const ia = a.id.length === 1 ? ALPHABET.indexOf(a.id) : ALPHABET.length + letters.indexOf(a);
  const ib = b.id.length === 1 ? ALPHABET.indexOf(b.id) : ALPHABET.length + letters.indexOf(b);
  return ia - ib;
});

/** Art eines Buchstabens, abgeleitet aus der Lektion, in der er vorkommt. Kombinationen ohne eigene Lektion zählen zu „zwei Buchstaben“. */
export function letterKind(letterId: string): LetterKind {
  for (const k of LETTER_KINDS) {
    if (alphabetLessons.find((l) => l.id === k.lessonId)?.letters.includes(letterId)) return k.id;
  }
  return 'combo';
}
