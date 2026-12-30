// Konjugations-Training (KONZEPT.md, Abschnitt 5.1). Reine Funktionen über die Verbtabellen und den Lernstand.
// - Verben werden automatisch aktiv, sobald man sie im Wortschatz gelernt hat
// - Zeiten werden automatisch aktiv, sobald die passende Grammatik-Lektion erledigt ist
// - von Hand gesetzte Haken haben Vorrang und werden nie automatisch überschrieben
// - Abfragen mischen Verben, Zeiten und Personen; schwache Formen kommen öfter
import { formOf, IMPERATIVE_PERSONS, TENSES, type Tense, type VerbTable } from '../content/verbs';
import { itemId, type ConjugationState, type LearnerState } from './model';
import { dayKey, fold } from './text';

export const statKey = (verbId: string, tense: Tense) => `${verbId}|${tense}`;

export function verbActive(state: LearnerState, verbId: string): boolean {
  const manual = state.conjugation.verbs[verbId];
  return manual ?? !!state.items[itemId('word', verbId)];
}

export function tenseActive(state: LearnerState, tense: Tense): boolean {
  const manual = state.conjugation.tenses[tense];
  if (manual !== undefined) return manual;
  const lessonId = TENSES.find((t) => t.id === tense)?.lessonId;
  return !!lessonId && !!state.lessons[lessonId];
}

export function setManual(state: LearnerState, kind: 'verbs' | 'tenses', patch: Record<string, boolean>): LearnerState {
  const c = state.conjugation;
  return { ...state, conjugation: { ...c, [kind]: { ...c[kind], ...patch } } };
}

export interface Prompt {
  verbId: string;
  tense: Tense;
  person: number;
  answer: string;
  irregular: boolean;
}

/** Alle möglichen Abfragen aus aktiven Verben und Zeiten */
export function promptPool(verbs: readonly VerbTable[], tenses: readonly Tense[]): Prompt[] {
  const out: Prompt[] = [];
  for (const v of verbs) {
    for (const tense of tenses) {
      const persons = tense === 'imperative' ? IMPERATIVE_PERSONS : [0, 1, 2, 3, 4, 5];
      for (const person of persons) {
        const f = formOf(v, tense, person);
        if (f) out.push({ verbId: v.id, tense, person, answer: f.text, irregular: f.irregular });
      }
    }
  }
  return out;
}

/** Gewicht: schwache und neue Formen öfter; unregelmäßige etwas öfter */
function weight(p: Prompt, stats: ConjugationState['stats']): number {
  const s = stats[statKey(p.verbId, p.tense)];
  const base = !s || s.n === 0 ? 2 : 1 + 3 * (1 - s.ok / s.n);
  return base * (p.irregular ? 1.3 : 1);
}

/** Nächste Abfrage: gewichtet, nie dasselbe Verb und dieselbe Zeit wie eben */
export function nextPrompt(pool: readonly Prompt[], stats: ConjugationState['stats'], last: Prompt | undefined, rng: () => number): Prompt | undefined {
  const candidates = pool.filter((p) => !last || pool.length < 3 || (p.verbId !== last.verbId && !(p.tense === last.tense && p.person === last.person)));
  const list = candidates.length ? candidates : pool;
  const total = list.reduce((n, p) => n + weight(p, stats), 0);
  let r = rng() * total;
  for (const p of list) {
    r -= weight(p, stats);
    if (r <= 0) return p;
  }
  return list[list.length - 1];
}

export type Verdict = 'right' | 'accent' | 'wrong';

const normalize = (s: string) => s.normalize('NFC').toLocaleLowerCase('el').replace(/\s+/g, ' ').trim().replace(/σ(?=\s|$)/g, 'ς');

/** Antwort prüfen. „θα“/„να“ darf man weglassen. Nur der Akzent falsch = „fast richtig“. */
export function checkAnswer(input: string, expected: string): Verdict {
  const a = normalize(input);
  const variants = [expected, expected.replace(/^(θα|να) /, '')].map(normalize);
  if (variants.includes(a)) return 'right';
  if (variants.some((v) => fold(v) === fold(a))) return 'accent';
  return 'wrong';
}

/** Antwort zählen: Statistik je Verb und Zeit, Zähler für das Tagesziel */
export function recordAnswer(state: LearnerState, p: Prompt, verdict: Verdict, now: Date): LearnerState {
  const c = state.conjugation;
  const key = statKey(p.verbId, p.tense);
  const prev = c.stats[key] ?? { n: 0, ok: 0, last: '' };
  const day = dayKey(now);
  return {
    ...state,
    conjugation: {
      ...c,
      stats: { ...c.stats, [key]: { n: prev.n + 1, ok: prev.ok + (verdict === 'wrong' ? 0 : 1), last: now.toISOString() } },
      day: { day, count: (c.day.day === day ? c.day.count : 0) + 1 },
    },
  };
}

export const countToday = (state: LearnerState, now: Date): number => (state.conjugation.day.day === dayKey(now) ? state.conjugation.day.count : 0);

/** Auswahl aus 4 Formen: andere Personen derselben Zeit und dieselbe Person in anderen Zeiten */
export function optionsFor(p: Prompt, verb: VerbTable, rng: () => number): { options: string[]; answer: number } {
  const seen = new Set([fold(p.answer)]);
  const others: string[] = [];
  const add = (text: string | undefined) => {
    if (!text || others.length >= 3) return;
    const k = fold(text);
    if (seen.has(k)) return;
    seen.add(k);
    others.push(text);
  };
  const shuffle = <T,>(a: T[]) => a.map((x) => [rng(), x] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  for (const person of shuffle([0, 1, 2, 3, 4, 5])) add(formOf(verb, p.tense, person)?.text);
  for (const t of shuffle(TENSES.map((x) => x.id))) add(formOf(verb, t, p.person)?.text);
  const options = shuffle([p.answer, ...others]);
  return { options, answer: options.indexOf(p.answer) };
}

/** Schwache Formen: Verb + Zeit mit der niedrigsten Quote (mindestens 3 Abfragen) */
export function weakest(state: LearnerState, limit = 8): { verbId: string; tense: Tense; ratio: number; n: number }[] {
  return Object.entries(state.conjugation.stats)
    .filter(([, s]) => s.n >= 3 && s.ok < s.n)
    .map(([key, s]) => {
      const [verbId, tense] = key.split('|') as [string, Tense];
      return { verbId, tense, ratio: s.ok / s.n, n: s.n };
    })
    .sort((a, b) => a.ratio - b.ratio)
    .slice(0, limit);
}
