// Wertet eine fertige Runde aus und liefert den neuen Lernstand (unveränderlich).
// Pro Wort zählt, wie oft es dran war und wie oft es falsch war (KONZEPT.md, Abschnitt 3.6):
// alles richtig = „gut“, einzelne Fehler = „schwer“, mehr als die Hälfte falsch = „nochmal“.
// Pro Wort und Tag zählt nur die erste Runde; weitere Runden am selben Tag ändern die Abstände nicht.
import { completePass } from './lessons';
import { itemId, type Grade, type ItemId, type ItemProgress, type LearnerState } from './model';
import type { ApplyContext } from './session';
import { dayKey } from './text';

export interface WordTally {
  attempts: number;
  wrong: number;
}

export interface RoundResult {
  words: Record<string, WordTally>;
  /** Buchstaben und Grammatik zum Auffrischen: richtig beim ersten Versuch? */
  letters: Record<string, boolean>;
  grammar: Record<string, boolean>;
  /** Sätze, die beim ersten Versuch richtig waren: die anderen Wörter darin werden mitgelernt */
  sentencesOk: string[];
  answers: number;
  correct: number;
  seconds: number;
  /** Durchgang dieser Lektion ist erledigt */
  lessonPass?: string;
}

export const emptyResult = (): RoundResult => ({ words: {}, letters: {}, grammar: {}, sentencesOk: [], answers: 0, correct: 0, seconds: 0 });

export function gradeOf(t: WordTally): Grade {
  if (t.wrong === 0) return 'good';
  if (t.wrong * 2 > t.attempts) return 'again';
  return 'hard';
}

export function applyRound(state: LearnerState, result: RoundResult, ctx: ApplyContext): LearnerState {
  const { now, scheduler } = ctx;
  const today = dayKey(now);
  const items = { ...state.items };
  const nowIso = now.toISOString();
  let newWords = 0;

  const review = (iid: ItemId, grade: Grade) => {
    const prev = items[iid];
    if (prev?.card.lastReview && dayKey(new Date(prev.card.lastReview)) === today) return;
    const card = scheduler.review(prev?.card ?? scheduler.newCard(now), grade, now);
    items[iid] = { ...(prev ?? { introducedAt: nowIso }), card } satisfies ItemProgress;
  };

  for (const [wordId, tally] of Object.entries(result.words)) {
    if (tally.attempts === 0) continue;
    const iid = itemId('word', wordId);
    if (!items[iid]) newWords++;
    review(iid, gradeOf(tally));
  }
  for (const [id, ok] of Object.entries(result.letters)) review(itemId('letter', id), ok ? 'good' : 'again');
  for (const [id, ok] of Object.entries(result.grammar)) review(itemId('grammar', id), ok ? 'good' : 'again');

  // Mitlernen: bekannte Wörter in richtig verstandenen Sätzen
  for (const sid of result.sentencesOk) {
    const s = ctx.sentence?.(sid);
    if (!s) continue;
    for (const lemma of new Set(s.lemmas)) {
      if (result.words[lemma]) continue;
      const iid = itemId('word', lemma);
      const prev = items[iid];
      if (!prev) continue;
      const card = scheduler.implicit(prev.card, true, now);
      if (card) items[iid] = { ...prev, card };
    }
  }

  let next: LearnerState = {
    ...state,
    items,
    history: logAnswers(state.history, now, { answers: result.answers, correct: result.correct, newWords, seconds: result.seconds }),
  };
  if (result.lessonPass) next = completePass(next, result.lessonPass, now);
  return next;
}

export function logAnswers(
  history: LearnerState['history'],
  now: Date,
  add: { answers: number; correct: number; newWords: number; seconds: number },
): LearnerState['history'] {
  const day = dayKey(now);
  const last = history[history.length - 1];
  const entry = last && last.day === day ? { ...last } : { day, answers: 0, correct: 0, newWords: 0, seconds: 0 };
  entry.answers += add.answers;
  entry.correct += add.correct;
  entry.newWords += add.newWords;
  entry.seconds += add.seconds;
  const rest = last && last.day === day ? history.slice(0, -1) : history;
  // 365 Tage reichen für Statistik und Anpassung
  return [...rest, entry].slice(-365);
}

/** Eigene Eselsbrücke speichern (leer = löschen) */
export function setMnemonic(state: LearnerState, wordId: string, text: string): LearnerState {
  const mnemonics = { ...state.mnemonics };
  const t = text.trim();
  if (t) mnemonics[wordId] = t;
  else delete mnemonics[wordId];
  return { ...state, mnemonics };
}
