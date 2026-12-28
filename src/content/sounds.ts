import type { SoundSet } from './types';

// „Laute unterscheiden“: Hörtraining mit wechselnden Stimmen (HVPT). Später echte Aufnahmen (Common Voice).

export const soundSets: SoundSet[] = [
  {
    id: 'l1', area: 'sounds', title: 'Betonung hören', subtitle: 'πότε oder ποτέ?', prereqs: [{ kind: 'lesson', id: 'a6' }],
    intro: 'Zwei Wörter, nur die Betonung ist anders. Hör zu und wähle das richtige.',
    items: [
      { kind: 'pair', a: { gr: 'πότε', de: 'wann?' }, b: { gr: 'ποτέ', de: 'nie' } },
      { kind: 'pair', a: { gr: 'άλλα', de: 'andere' }, b: { gr: 'αλλά', de: 'aber' } },
      { kind: 'pair', a: { gr: 'γέρος', de: 'alter Mann' }, b: { gr: 'γερός', de: 'kräftig' } },
      { kind: 'pair', a: { gr: 'πίνω', de: 'ich trinke' }, b: { gr: 'πεινώ', de: 'ich habe Hunger' } },
      { kind: 'pair', a: { gr: 'νόμος', de: 'Gesetz' }, b: { gr: 'νομός', de: 'Bezirk' } },
    ],
  },
  {
    id: 'l2', area: 'sounds', title: 'γ oder χ?', subtitle: 'weich oder hart', prereqs: [{ kind: 'lesson', id: 'a3' }],
    intro: 'γ ist ein weiches, summendes „ch“, χ ein hartes wie in „ach“.',
    items: [
      { kind: 'pair', a: { gr: 'γάλα', de: 'Milch' }, b: { gr: 'χάλια', de: 'mies' } },
      { kind: 'identify', gr: 'χέρι', de: 'Hand', options: ['γ', 'χ'], answer: 1 },
      { kind: 'identify', gr: 'γεια', de: 'hallo', options: ['γ', 'χ'], answer: 0 },
      { kind: 'identify', gr: 'χώρα', de: 'Land', options: ['γ', 'χ'], answer: 1 },
      { kind: 'identify', gr: 'γράφω', de: 'ich schreibe', options: ['γ', 'χ'], answer: 0 },
      { kind: 'identify', gr: 'όχι', de: 'nein', options: ['γ', 'χ'], answer: 1 },
    ],
  },
  {
    id: 'l3', area: 'sounds', title: 'δ oder θ?', subtitle: 'summend oder zischend', prereqs: [{ kind: 'lesson', id: 'a2' }],
    intro: 'Beide klingen wie englisches „th“: δ summt (this), θ zischt (think).',
    items: [
      { kind: 'identify', gr: 'δέκα', de: 'zehn', options: ['δ', 'θ'], answer: 0 },
      { kind: 'identify', gr: 'θέλω', de: 'ich will', options: ['δ', 'θ'], answer: 1 },
      { kind: 'identify', gr: 'εδώ', de: 'hier', options: ['δ', 'θ'], answer: 0 },
      { kind: 'identify', gr: 'θα', de: 'werde', options: ['δ', 'θ'], answer: 1 },
      { kind: 'identify', gr: 'αδερφή', de: 'Schwester', options: ['δ', 'θ'], answer: 0 },
      { kind: 'identify', gr: 'πεθερά', de: 'Schwiegermutter', options: ['δ', 'θ'], answer: 1 },
    ],
  },
  {
    id: 'l4', area: 'sounds', title: 'Frage oder Aussage?', subtitle: 'die Satzmelodie', prereqs: [],
    intro: 'Θέλεις καφέ. und Θέλεις καφέ; unterscheiden sich nur im Tonfall. Hör auf die Melodie am Ende.',
    items: [
      { kind: 'identify', gr: 'Θέλεις καφέ;', de: 'Willst du Kaffee?', options: ['Frage', 'Aussage'], answer: 0 },
      { kind: 'identify', gr: 'Θέλεις καφέ.', de: 'Du willst Kaffee.', options: ['Frage', 'Aussage'], answer: 1 },
      { kind: 'identify', gr: 'Είσαι καλά;', de: 'Geht’s dir gut?', options: ['Frage', 'Aussage'], answer: 0 },
      { kind: 'identify', gr: 'Είσαι εδώ.', de: 'Du bist hier.', options: ['Frage', 'Aussage'], answer: 1 },
      { kind: 'identify', gr: 'Μιλάς ελληνικά;', de: 'Sprichst du Griechisch?', options: ['Frage', 'Aussage'], answer: 0 },
    ],
  },
  {
    id: 'l5', area: 'sounds', title: 'Geschrieben vs. gesprochen', subtitle: 'Wörter verschmelzen', prereqs: [{ kind: 'lesson', id: 'a4' }],
    intro: 'In normalem Tempo verschmelzen Wörter. Hör erst langsam, dann normal.',
    items: [
      { kind: 'spoken', written: 'τον πατέρα', spoken: 'tombatéra', de: 'den Vater' },
      { kind: 'spoken', written: 'στην πόλη', spoken: 'stimbóli', de: 'in der Stadt' },
      { kind: 'spoken', written: 'τον καφέ', spoken: 'tongafé', de: 'den Kaffee' },
      { kind: 'spoken', written: 'δεν ξέρω', spoken: 'dhengséro', de: 'ich weiß nicht' },
      { kind: 'spoken', written: 'σ’ αγαπώ', spoken: 'saghapó', de: 'ich liebe dich' },
    ],
  },
  {
    id: 'l6', area: 'sounds', title: 'So klingt’s im Norden', subtitle: 'Thessaloniki und Umgebung', optional: true, prereqs: [{ kind: 'lesson', id: 'l5' }],
    intro: 'Zum Verstehen, nicht zum Nachmachen: typische Merkmale aus Nordgriechenland.',
    items: [
      { kind: 'north', standard: 'Θεσσαλονίκη', north: 'Θσαλουνίκ’', de: 'Thessaloniki', explain: 'Unbetonte Vokale werden verschluckt, aus o wird oft u.' },
      { kind: 'north', standard: 'σου λέω', north: 'σε λέω', de: 'ich sag’s dir', explain: 'Im Norden steht oft σε statt σου.' },
      { kind: 'north', standard: 'καλά', north: 'καλά (mit dunklem l)', de: 'gut', explain: 'Vor a, o, u klingt das l dunkler, fast wie im Englischen „ball“.' },
      { kind: 'north', standard: 'παιδιά', north: 'πιδιά', de: 'Kinder', explain: 'Unbetontes e wird zu i.' },
    ],
  },
];
