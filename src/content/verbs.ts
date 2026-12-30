// Konjugationstabellen (aus pipeline/verbs.py, Wiktionary). Eine Form mit „!“ davor ist unregelmäßig,
// d. h. sie wird nicht nach dem Muster ihrer Gruppe gebildet. Leere Formen gibt es bei dem Verb nicht.
import generated from './generated/verbs.json';

export type VerbGroup = 'A' | 'B1' | 'B2' | 'P';
export type Tense = 'present' | 'imperfect' | 'aorist' | 'futCont' | 'futSimple' | 'subj' | 'imperative';

interface RawVerb {
  id: string;
  group: VerbGroup;
  present: string[];
  imperfect: string[];
  aorist: string[];
  futCont: string[];
  futSimple: string[];
  subj: string[];
  impPerf: string[];
  impCont: string[];
  participle?: string;
}

export interface Form {
  text: string;
  irregular: boolean;
}

export interface VerbTable {
  /** gleiche ID wie das Wort im Wortschatz */
  id: string;
  group: VerbGroup;
  /** Zeit → 6 Personen (εγώ … αυτοί); leere Formen = gibt es nicht */
  tenses: Record<Exclude<Tense, 'imperative'>, Form[]>;
  /** Befehlsform [εσύ, εσείς] */
  imperative: { once: Form[]; ongoing: Form[] };
  participle?: string;
  irregular: boolean;
}

const form = (raw = ''): Form => ({ text: raw.replace(/^!/, ''), irregular: raw.startsWith('!') });

export const verbs: VerbTable[] = (generated as RawVerb[]).map((v) => {
  const tenses = {
    present: v.present.map(form),
    imperfect: v.imperfect.map(form),
    aorist: v.aorist.map(form),
    futCont: v.futCont.map(form),
    futSimple: v.futSimple.map(form),
    subj: v.subj.map(form),
  };
  const imperative = { once: v.impPerf.map(form), ongoing: v.impCont.map(form) };
  const all = [...Object.values(tenses).flat(), ...imperative.once, ...imperative.ongoing];
  return { id: v.id, group: v.group, tenses, imperative, ...(v.participle ? { participle: v.participle } : {}), irregular: all.some((f) => f.irregular) };
});

const verbById = new Map(verbs.map((v) => [v.id, v]));
export const getVerb = (id: string): VerbTable | undefined => verbById.get(id);

export const PERSONS = ['εγώ', 'εσύ', 'αυτός/ή/ό', 'εμείς', 'εσείς', 'αυτοί/ές/ά'] as const;
/** Personen der Befehlsform (Index in PERSONS) */
export const IMPERATIVE_PERSONS = [1, 4] as const;

export const GROUPS: Record<VerbGroup, { title: string; example: string }> = {
  A: { title: 'wie γράφω', example: 'γράφω' },
  B1: { title: 'wie αγαπάω', example: 'αγαπάω' },
  B2: { title: 'wie μπορώ', example: 'μπορώ' },
  P: { title: 'auf -ομαι', example: 'έρχομαι' },
};

/** Zeiten im Training: Titel und die Grammatik-Lektion, nach der sie automatisch angehakt werden */
export const TENSES: { id: Tense; title: string; short: string; lessonId: string }[] = [
  { id: 'present', title: 'Präsens', short: 'jetzt', lessonId: 'g2' },
  { id: 'subj', title: 'να-Form', short: 'να …', lessonId: 'g4' },
  { id: 'futCont', title: 'Zukunft andauernd', short: 'θα … (immer wieder)', lessonId: 'g5' },
  { id: 'futSimple', title: 'Zukunft einmalig', short: 'θα … (einmal)', lessonId: 'g5' },
  { id: 'aorist', title: 'Vergangenheit', short: 'einmal, abgeschlossen', lessonId: 'g6' },
  { id: 'imperfect', title: 'Imperfekt', short: 'gerade, immer wieder', lessonId: 'g8' },
  { id: 'imperative', title: 'Befehlsform', short: 'mach!', lessonId: 'g6' },
];

/** Die Form zu Zeit und Person (Befehlsform: einmalige Form, sonst die andauernde). */
export function formOf(v: VerbTable, tense: Tense, person: number): Form | undefined {
  if (tense === 'imperative') {
    const i = IMPERATIVE_PERSONS.indexOf(person as 1 | 4);
    if (i < 0) return undefined;
    const f = v.imperative.once[i]?.text ? v.imperative.once[i] : v.imperative.ongoing[i];
    return f?.text ? f : undefined;
  }
  const f = v.tenses[tense][person];
  return f?.text ? f : undefined;
}

/** Alle Texte eines Verbs, die vorgelesen werden (für die Aufnahmen) */
export function verbTexts(v: VerbTable): string[] {
  const forms = [...Object.values(v.tenses).flat(), ...v.imperative.once, ...v.imperative.ongoing].map((f) => f.text);
  return [...forms, ...(v.participle ? [v.participle] : [])].filter(Boolean);
}
