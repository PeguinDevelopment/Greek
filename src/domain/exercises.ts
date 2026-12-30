// Übungen einer Runde (KONZEPT.md, Abschnitt 3.2–3.4). Reine Funktionen: Eingabe sind Wörter, Sätze und ein
// Zufallsgenerator, Ausgabe ist die Liste der Übungen. Bewertet wird in round.ts.
//
// Grundsätze:
// - jedes Wort kommt mehrmals dran (Lernen 5×, Wiederholen 3×), jedes Mal in einer anderen Übungsart
// - neue Wörter werden in kleinen Gruppen vorgestellt und gleich geübt, danach alles gemischt
// - nie zweimal dasselbe Wort direkt hintereinander
// - falsche Antwortmöglichkeiten kommen aus der Lektion und aus bekannten Wörtern, nicht aus derselben Gruppe
import type { Sentence, Word } from './model';
import { fold, tokenize } from './text';

export type SoloKind = 'pickDe' | 'pickGr' | 'pickImage' | 'listenDe' | 'letters' | 'listenLetters';
export type SentenceKind = 'gap' | 'listenSentence' | 'buildSentence' | 'tapWord' | 'listenBuild';
export type WordKind = SoloKind | SentenceKind;
export type ReviewMode = 'solo' | 'sentences' | 'mixed';

interface Base {
  wordId: string;
  /** Wiederholung nach einem Fehler */
  retry?: boolean;
}

export type Exercise =
  | (Base & { kind: 'intro' })
  | (Base & { kind: 'pickDe' | 'listenDe'; options: string[]; answer: number })
  | (Base & { kind: 'pickGr' | 'pickImage'; options: string[]; answer: number })
  | (Base & { kind: 'letters' | 'listenLetters'; tiles: string[]; target: string[] })
  | (Base & { kind: 'gap'; sentenceId: string; tokenIndex: number; options: string[]; answer: number })
  | (Base & { kind: 'listenSentence'; sentenceId: string; options: string[]; answer: number })
  | (Base & { kind: 'buildSentence' | 'listenBuild'; sentenceId: string; tiles: string[]; target: string[] })
  | (Base & { kind: 'tapWord'; sentenceId: string; targets: number[] });

export type ExerciseKind = Exercise['kind'];

export interface ExerciseContext {
  words: ReadonlyMap<string, Word>;
  /** Sätze, in denen ein Wort vorkommt */
  sentencesWith: (wordId: string) => readonly Sentence[];
  /** Wörter, deren Bedeutung man schon kennt (für Sätze und falsche Antworten) */
  known: ReadonlySet<string>;
  hasImage: (wordId: string) => boolean;
  rng: () => number;
}

/** Übungsarten je Durchgang: vom Erkennen zum Selbst-Bilden, ab Durchgang 2 mit Sätzen */
export const PASS_KINDS: Record<number, WordKind[]> = {
  1: ['pickDe', 'pickImage', 'pickDe', 'pickImage', 'pickDe'],
  2: ['listenDe', 'pickGr', 'gap', 'listenSentence'],
  3: ['letters', 'buildSentence', 'tapWord', 'pickGr'],
  4: ['listenLetters', 'listenBuild', 'tapWord', 'listenDe'],
};
export const SOLO_KINDS: SoloKind[] = ['pickDe', 'pickGr', 'listenDe', 'letters', 'pickImage', 'listenLetters'];
export const SENTENCE_KINDS: SentenceKind[] = ['gap', 'listenSentence', 'buildSentence', 'tapWord', 'listenBuild'];

/** Ersatz, wenn eine Übungsart für ein Wort nicht geht (kein Bild, kein passender Satz, Wort zu lang) */
const FALLBACK: Partial<Record<WordKind, WordKind>> = {
  pickImage: 'pickDe',
  gap: 'pickGr',
  listenSentence: 'listenDe',
  buildSentence: 'letters',
  tapWord: 'pickGr',
  listenBuild: 'listenLetters',
  letters: 'pickGr',
  listenLetters: 'listenDe',
};

export const LEARN_REPS = 5;
export const LEARN_REPS_LARGE = 3;
export const REVIEW_REPS = 3;
const INTRO_CHUNK = 3;
const MAX_BUILD_TOKENS = 8;
const MAX_LETTERS = 10;
const GREEK_LETTERS = 'αβγδεζηθικλμνξοπρστυφχψω';

// ───────────── Hilfen ─────────────

export function shuffled<T>(list: readonly T[], rng: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Buchstaben eines Wortes für die Bausteine (Akzente bleiben am Buchstaben) */
export const lettersOf = (gr: string): string[] => Array.from(gr.normalize('NFC').toLocaleLowerCase('el'));

const canSpell = (w: Word) => /^[\p{Script=Greek}]+$/u.test(w.gr) && lettersOf(w.gr).length <= MAX_LETTERS && lettersOf(w.gr).length >= 2;

/** Wörter für falsche Antworten: erst aus dem Pool (Lektion, bekannte Wörter), gleiche Wortart bevorzugt */
function distractors(target: Word, pool: readonly string[], ctx: ExerciseContext, n: number, key: (w: Word) => string, allowGroup: boolean): string[] {
  const seen = new Set([fold(key(target))]);
  const out: string[] = [];
  const take = (ids: Iterable<string>) => {
    for (const id of ids) {
      if (out.length >= n) return;
      const w = ctx.words.get(id);
      if (!w || w.id === target.id) continue;
      if (!allowGroup && target.group && w.group === target.group) continue;
      const k = fold(key(w));
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(key(w));
    }
  };
  const samePos = (id: string) => ctx.words.get(id)?.pos === target.pos;
  const p = shuffled(pool, ctx.rng);
  take(p.filter(samePos));
  take(p);
  take(shuffled([...ctx.words.keys()].filter(samePos), ctx.rng));
  take(shuffled([...ctx.words.keys()], ctx.rng));
  return out;
}

function choice(correct: string, others: string[], rng: () => number): { options: string[]; answer: number } {
  const options = shuffled([correct, ...others], rng);
  return { options, answer: options.indexOf(correct) };
}

/** Passender Satz: alle anderen Wörter sind bekannt; bevorzugt einer, der in der Runde noch nicht dran war */
function pickSentence(wordId: string, ctx: ExerciseContext, allowed: ReadonlySet<string>, used: Set<string>, forBuilding: boolean): Sentence | undefined {
  const fits = ctx.sentencesWith(wordId).filter((s) => {
    if (!s.lemmas.every((l) => l === wordId || allowed.has(l))) return false;
    const n = tokenize(s.gr).length;
    return !forBuilding || (n >= 2 && n <= MAX_BUILD_TOKENS);
  });
  if (!fits.length) return undefined;
  const fresh = fits.filter((s) => !used.has(s.id));
  const s = shuffled(fresh.length ? fresh : fits, ctx.rng)[0]!;
  used.add(s.id);
  return s;
}

interface BuildState {
  ctx: ExerciseContext;
  pool: readonly string[];
  allowed: ReadonlySet<string>;
  used: Set<string>;
  allowGroup: boolean;
}

/** Baut eine Übung; gibt undefined zurück, wenn die Art für das Wort nicht geht. */
function make(kind: WordKind, w: Word, b: BuildState): Exercise | undefined {
  const { ctx } = b;
  const de = (x: Word) => x.de;
  const gr = (x: Word) => x.gr;
  switch (kind) {
    case 'pickDe':
    case 'listenDe':
      return { kind, wordId: w.id, ...choice(w.de, distractors(w, b.pool, ctx, 3, de, b.allowGroup), ctx.rng) };
    case 'pickGr':
      return { kind, wordId: w.id, ...choice(w.gr, distractors(w, b.pool, ctx, 3, gr, b.allowGroup), ctx.rng) };
    case 'pickImage':
      if (!ctx.hasImage(w.id)) return undefined;
      return { kind, wordId: w.id, ...choice(w.gr, distractors(w, b.pool, ctx, 3, gr, b.allowGroup), ctx.rng) };
    case 'letters':
    case 'listenLetters': {
      if (!canSpell(w)) return undefined;
      const target = lettersOf(w.gr);
      const extra = shuffled([...GREEK_LETTERS].filter((c) => !target.some((t) => fold(t) === c)), ctx.rng).slice(0, 2);
      return { kind, wordId: w.id, target, tiles: shuffled([...target, ...extra], ctx.rng) };
    }
    case 'gap': {
      const s = pickSentence(w.id, ctx, b.allowed, b.used, false);
      if (!s) return undefined;
      const tokenIndex = s.lemmas.indexOf(w.id);
      const token = tokenize(s.gr)[tokenIndex]?.word;
      if (tokenIndex < 0 || !token) return undefined;
      const others = distractors(w, b.pool, ctx, 3, gr, b.allowGroup).filter((x) => fold(x) !== fold(token));
      return { kind, wordId: w.id, sentenceId: s.id, tokenIndex, ...choice(token, others.slice(0, 3), ctx.rng) };
    }
    case 'listenSentence': {
      const s = pickSentence(w.id, ctx, b.allowed, b.used, false);
      if (!s) return undefined;
      const seen = new Set([s.de]);
      const others: string[] = [];
      for (const id of shuffled(b.pool, ctx.rng)) {
        for (const o of ctx.sentencesWith(id)) {
          if (others.length >= 3) break;
          if (seen.has(o.de) || o.lemmas.includes(w.id)) continue;
          seen.add(o.de);
          others.push(o.de);
        }
        if (others.length >= 3) break;
      }
      if (others.length < 2) return undefined;
      return { kind, wordId: w.id, sentenceId: s.id, ...choice(s.de, others, ctx.rng) };
    }
    case 'buildSentence':
    case 'listenBuild': {
      const s = pickSentence(w.id, ctx, b.allowed, b.used, true);
      if (!s) return undefined;
      const target = tokenize(s.gr).map((t) => t.word);
      const inTarget = new Set(target.map(fold));
      const extra = distractors(w, b.pool, ctx, 6, gr, true).filter((x) => !inTarget.has(fold(x))).slice(0, 2);
      return { kind, wordId: w.id, sentenceId: s.id, target, tiles: shuffled([...target, ...extra], ctx.rng) };
    }
    case 'tapWord': {
      const s = pickSentence(w.id, ctx, b.allowed, b.used, false);
      if (!s || tokenize(s.gr).length < 3) return undefined;
      const targets = s.lemmas.flatMap((l, i) => (l === w.id ? [i] : []));
      return { kind, wordId: w.id, sentenceId: s.id, targets };
    }
  }
}

function makeWithFallback(kind: WordKind, w: Word, b: BuildState): Exercise {
  let k: WordKind | undefined = kind;
  for (let guard = 0; k && guard < 4; guard++) {
    const ex = make(k, w, b);
    if (ex) return ex;
    k = FALLBACK[k];
  }
  return make('pickDe', w, b)!;
}

/** Je Wort `reps` Übungen, reihum aus den erlaubten Arten (Startpunkt zufällig) */
function exercisesFor(w: Word, kinds: readonly WordKind[], reps: number, b: BuildState): Exercise[] {
  const order = shuffled(kinds, b.ctx.rng);
  return Array.from({ length: reps }, (_, i) => makeWithFallback(order[i % order.length]!, w, b));
}

/** Reihum mischen; nie dasselbe Wort direkt hintereinander, wenn es sich vermeiden lässt */
export function interleave(lists: Exercise[][], rng: () => number, last?: string): Exercise[] {
  const queues = lists.map((l) => [...l]).filter((l) => l.length);
  const out: Exercise[] = [];
  let prev = last;
  while (queues.some((q) => q.length)) {
    for (const q of shuffled(queues.filter((x) => x.length), rng)) {
      const ex = q.shift()!;
      out.push(ex);
    }
  }
  // Nachbarn mit gleichem Wort auseinanderziehen
  for (let i = 0; i < out.length; i++) {
    if (out[i]!.wordId !== prev) {
      prev = out[i]!.wordId;
      continue;
    }
    const j = out.findIndex((x, k) => k > i && x.wordId !== prev && out[k - 1]?.wordId !== x.wordId);
    if (j > i) [out[i], out[j]] = [out[j]!, out[i]!];
    prev = out[i]!.wordId;
  }
  return out;
}

// ───────────── Runden ─────────────

export interface LearnSpec {
  wordIds: readonly string[];
  pass: number;
  /** Wörter, die zum ersten Mal vorkommen (bekommen eine Kennenlern-Karte) */
  introduce: ReadonlySet<string>;
  /** Themen-Lektion: ähnliche Wörter dürfen gegeneinander antreten (z. B. alle Pronomen) */
  allowGroup?: boolean;
}

export function learnRound(spec: LearnSpec, ctx: ExerciseContext): Exercise[] {
  const words = spec.wordIds.map((id) => ctx.words.get(id)).filter((w): w is Word => !!w);
  const lessonIds = new Set(words.map((w) => w.id));
  const b: BuildState = {
    ctx,
    pool: [...lessonIds, ...ctx.known],
    allowed: new Set([...ctx.known, ...lessonIds]),
    used: new Set(),
    allowGroup: !!spec.allowGroup,
  };
  const kinds = PASS_KINDS[Math.min(4, Math.max(1, spec.pass))]!;
  const reps = words.length > 10 ? LEARN_REPS_LARGE : LEARN_REPS;
  const per = new Map(words.map((w) => [w.id, exercisesFor(w, kinds, reps, b)]));

  const out: Exercise[] = [];
  const fresh = words.filter((w) => spec.introduce.has(w.id));
  for (let i = 0; i < fresh.length; i += INTRO_CHUNK) {
    const chunk = fresh.slice(i, i + INTRO_CHUNK);
    for (const w of chunk) out.push({ kind: 'intro', wordId: w.id });
    // gleich zweimal üben, dann die nächste Gruppe
    const firstTwo = chunk.map((w) => per.get(w.id)!.splice(0, 2));
    out.push(...interleave(firstTwo, ctx.rng, out[out.length - 1]?.wordId));
  }
  out.push(...interleave([...per.values()], ctx.rng, out[out.length - 1]?.wordId));
  return out;
}

export function reviewRound(wordIds: readonly string[], mode: ReviewMode, ctx: ExerciseContext, reps = REVIEW_REPS): Exercise[] {
  const words = wordIds.map((id) => ctx.words.get(id)).filter((w): w is Word => !!w);
  const b: BuildState = { ctx, pool: [...wordIds, ...ctx.known], allowed: new Set([...ctx.known, ...wordIds]), used: new Set(), allowGroup: false };
  const kinds: WordKind[] = mode === 'solo' ? SOLO_KINDS : mode === 'sentences' ? SENTENCE_KINDS : [...SOLO_KINDS, ...SENTENCE_KINDS];
  return interleave(words.map((w) => exercisesFor(w, kinds, reps, b)), ctx.rng);
}

/** Dieselbe Übung nochmal (nach einem Fehler), mit neu gemischten Antworten */
export function retryOf(ex: Exercise, rng: () => number): Exercise {
  const again = { ...ex, retry: true } as Exercise;
  if ('options' in again && 'answer' in again) {
    const correct = again.options[again.answer]!;
    const options = shuffled(again.options, rng);
    return { ...again, options, answer: options.indexOf(correct) } as Exercise;
  }
  if ('tiles' in again) return { ...again, tiles: shuffled(again.tiles, rng) } as Exercise;
  return again;
}

/** Antwort aus Bausteinen prüfen (ohne Groß/Klein und Akzent-Varianten bei Satzbausteinen) */
export function tilesCorrect(ex: Extract<Exercise, { tiles: string[] }>, answer: readonly string[]): boolean {
  if (answer.length !== ex.target.length) return false;
  const exact = ex.kind === 'letters' || ex.kind === 'listenLetters';
  return answer.every((a, i) => (exact ? a === ex.target[i] : fold(a) === fold(ex.target[i]!)));
}
