// Tagesplanung („Heute lernen“). Reine Funktion: Lernstand + Inhalte → Liste von Lernschritten.
//
// Regeln (siehe KONZEPT.md, Abschnitt 6):
// - jeden Tag Neues: mindestens MIN_NEW neue Sätze, sonst je nach Erfolgsquote 5–9
// - ein neues Wort pro Satz, alle anderen Wörter sind schon bekannt
// - Wörter derselben Gruppe kommen nie am selben Tag neu (Interferenz)
// - neue Sätze werden so gewählt, dass sie fällige alte Wörter mit abdecken
// - Fundament-Wörter (häufig + sicher) bekommen keine eigenen Karten mehr
// - was nicht ins Zeitbudget passt, wird still auf die nächsten Tage verschoben (kein „Rückstand“)
import { itemId, parseItemId, type ItemId, type LearnerState, type Sentence, type Word } from './model';
import type { MemoryScheduler } from './scheduler';
import { dayKey } from './text';

export const MIN_NEW = 3;
export const MAX_NEW = 12;
/** Fundament-Wörter: so häufig, dass sie ständig in Sätzen vorkommen */
export const FUNDAMENT_MAX_RANK = 400;
/** Nicht zu weit in der Häufigkeitsliste vorspringen, um ein passendes Wort zu finden */
const LOOKAHEAD = 40;
const MAX_GRAMMAR_PER_DAY = 2;

export const COST_SECONDS = { new: 35, review: 18, practice: 15, letter: 10, grammar: 25 } as const;

export type CardMode = 'listen' | 'speak';

export type SessionStep =
  | { kind: 'new'; sentenceId: string; wordId: string; mode: 'listen' }
  | { kind: 'review'; sentenceId: string; focus: string[]; mode: CardMode }
  /** Übung am selben Tag (z. B. neues Wort nochmal sprechen). Ändert die Abstände nicht. */
  | { kind: 'practice'; sentenceId: string; focus: string[]; mode: CardMode }
  | { kind: 'letter'; letterId: string }
  | { kind: 'grammar'; lessonId: string };

export interface PlanInput {
  now: Date;
  minutes: number;
  words: readonly Word[];
  sentences: readonly Sentence[];
  state: LearnerState;
  scheduler: MemoryScheduler;
  /** Erfolgsquote der letzten Tage (0–1), falls bekannt */
  recentAccuracy?: number;
  targetRetention: number;
  /** freiwillig mehr: so viele neue Wörter zusätzlich zum Tagesziel */
  extraNew?: number;
}

export interface SessionPlan {
  steps: SessionStep[];
  newWordIds: string[];
  /** fällige Wörter, die heute geübt werden (ausdrücklich oder in neuen Sätzen) */
  reviewWordIds: string[];
  /** davon in neuen Sätzen mitgelernt */
  coveredByNew: number;
  /** fällige Wörter, die still auf später verschoben wurden */
  deferred: number;
  estimatedMinutes: number;
}

/** Wie viele neue Wörter heute insgesamt? Passt sich der Erfolgsquote an. */
export function dailyNewTarget(recentAccuracy: number | undefined, target: number): number {
  if (recentAccuracy === undefined) return 7;
  if (recentAccuracy < target - 0.12) return MIN_NEW;
  if (recentAccuracy < target - 0.05) return 5;
  if (recentAccuracy > target + 0.03) return 9;
  return 7;
}

export function isFundament(word: Word, state: LearnerState, scheduler: MemoryScheduler): boolean {
  const p = state.items[itemId('word', word.id)];
  return !!p && word.rank <= FUNDAMENT_MAX_RANK && scheduler.isStable(p.card);
}

export function planSession(input: PlanInput): SessionPlan {
  const { now, words, sentences, state, scheduler } = input;
  const today = dayKey(now);
  const byId = new Map(words.map((w) => [w.id, w]));
  const known = new Set<string>();
  let introducedToday = 0;
  const groupsToday = new Set<string>();

  for (const [iid, p] of Object.entries(state.items) as [ItemId, NonNullable<LearnerState['items'][ItemId]>][]) {
    const { kind, id } = parseItemId(iid);
    if (kind !== 'word') continue;
    known.add(id);
    if (!p.skipped && dayKey(new Date(p.introducedAt)) === today) {
      introducedToday++;
      const g = byId.get(id)?.group;
      if (g) groupsToday.add(g);
    }
  }

  // ── fällige Wörter, das unsicherste zuerst
  const due = words
    .filter((w) => {
      const p = state.items[itemId('word', w.id)];
      return p && scheduler.isDue(p.card, now) && !isFundament(w, state, scheduler);
    })
    .map((w) => ({ id: w.id, r: scheduler.retrievability(state.items[itemId('word', w.id)]!.card, now) }))
    .sort((a, b) => a.r - b.r)
    .map((x) => x.id);
  const uncovered = new Set(due);

  const budget = input.minutes * 60;
  let spent = 0;
  const usedSentences = new Set<string>();
  const knownNow = new Set(known);
  const isLearnable = (s: Sentence, except?: string) => s.lemmas.every((l) => l === except || knownNow.has(l));
  const coverage = (s: Sentence) => s.lemmas.reduce((n, l) => n + (uncovered.has(l) ? 1 : 0), 0);

  // ── neue Wörter
  const dailyTarget = Math.max(MIN_NEW, Math.min(MAX_NEW, dailyNewTarget(input.recentAccuracy, input.targetRetention)));
  const wanted = Math.max(0, dailyTarget - introducedToday) + (input.extraNew ?? 0);
  const newSteps: SessionStep[] = [];
  const practiceSteps: SessionStep[] = [];
  const newWordIds: string[] = [];
  let coveredByNew = 0;
  const candidates = words.filter((w) => !known.has(w.id)).sort((a, b) => a.rank - b.rank).slice(0, LOOKAHEAD);
  for (const w of candidates) {
    if (newWordIds.length >= wanted) break;
    if (w.group && groupsToday.has(w.group)) continue;
    const options = sentences.filter((s) => s.lemmas.includes(w.id) && !usedSentences.has(s.id) && isLearnable(s, w.id));
    if (options.length === 0) continue;
    // am meisten fällige Wörter mitnehmen, bei Gleichstand der kürzere Satz
    options.sort((a, b) => coverage(b) - coverage(a) || a.lemmas.length - b.lemmas.length);
    const intro = options[0]!;
    usedSentences.add(intro.id);
    for (const l of intro.lemmas) if (uncovered.delete(l)) coveredByNew++;
    knownNow.add(w.id);
    if (w.group) groupsToday.add(w.group);
    newWordIds.push(w.id);
    newSteps.push({ kind: 'new', sentenceId: intro.id, wordId: w.id, mode: 'listen' });
    spent += COST_SECONDS.new;
    // gleich nochmal üben, diesmal selbst sprechen – möglichst in einem anderen Satz
    const other = sentences.find((s) => s.id !== intro.id && s.lemmas.includes(w.id) && isLearnable(s) && !usedSentences.has(s.id));
    const practice = other ?? intro;
    if (other) usedSentences.add(other.id);
    practiceSteps.push({ kind: 'practice', sentenceId: practice.id, focus: [w.id], mode: 'speak' });
    spent += COST_SECONDS.practice;
  }

  // ── Wiederholungen: Sätze, die möglichst viele fällige Wörter auf einmal abdecken
  const reviewSteps: SessionStep[] = [];
  for (const wid of due) {
    if (spent + COST_SECONDS.review > budget) break;
    if (!uncovered.has(wid)) continue;
    const options = sentences.filter((s) => s.lemmas.includes(wid) && !usedSentences.has(s.id) && isLearnable(s));
    if (options.length === 0) continue;
    options.sort((a, b) => coverage(b) - coverage(a) || a.lemmas.length - b.lemmas.length);
    const s = options[0]!;
    usedSentences.add(s.id);
    const focus = [...new Set(s.lemmas.filter((l) => uncovered.has(l)))];
    focus.forEach((l) => uncovered.delete(l));
    const reps = state.items[itemId('word', wid)]?.card.reps ?? 0;
    reviewSteps.push({ kind: 'review', sentenceId: s.id, focus, mode: reps >= 2 && reviewSteps.length % 2 === 1 ? 'speak' : 'listen' });
    spent += COST_SECONDS.review;
  }

  // ── Buchstaben und Grammatik, die fällig sind
  const extra: SessionStep[] = [];
  let grammar = 0;
  for (const [iid, p] of Object.entries(state.items) as [ItemId, NonNullable<LearnerState['items'][ItemId]>][]) {
    const { kind, id } = parseItemId(iid);
    if (kind === 'word' || !scheduler.isDue(p.card, now)) continue;
    if (kind === 'letter' && spent + COST_SECONDS.letter <= budget) {
      extra.push({ kind: 'letter', letterId: id });
      spent += COST_SECONDS.letter;
    } else if (kind === 'grammar' && grammar < MAX_GRAMMAR_PER_DAY && spent + COST_SECONDS.grammar <= budget) {
      extra.push({ kind: 'grammar', lessonId: id });
      spent += COST_SECONDS.grammar;
      grammar++;
    }
  }

  // ── Reihenfolge: gemischt (Neues zwischen Wiederholungen), Übungen der neuen Wörter etwas später
  const steps: SessionStep[] = [];
  const letters = extra.filter((s) => s.kind === 'letter');
  const grammarSteps = extra.filter((s) => s.kind === 'grammar');
  steps.push(...letters);
  const maxLen = Math.max(newSteps.length, reviewSteps.length);
  for (let i = 0; i < maxLen; i++) {
    if (reviewSteps[i]) steps.push(reviewSteps[i]!);
    if (newSteps[i]) steps.push(newSteps[i]!);
    // Übung zum vorherigen neuen Wort: ein bisschen Abstand, bevor man es selbst sprechen muss
    if (practiceSteps[i - 1]) steps.push(practiceSteps[i - 1]!);
  }
  if (practiceSteps.length > 0 && practiceSteps.length >= maxLen) steps.push(practiceSteps[practiceSteps.length - 1]!);
  steps.push(...grammarSteps);

  const reviewWordIds = due.filter((id) => !uncovered.has(id));
  return {
    steps,
    newWordIds,
    reviewWordIds,
    coveredByNew,
    deferred: uncovered.size,
    estimatedMinutes: Math.max(1, Math.round(spent / 60)),
  };
}
