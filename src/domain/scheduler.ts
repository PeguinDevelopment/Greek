// Wiederholungsplaner: einzige Stelle, die ts-fsrs kennt.
// Wenn sich die Bibliothek ändert, muss nur diese Datei angepasst werden.
import { createEmptyCard, fsrs, Rating, type Card, type Grade as FsrsGrade, type State } from 'ts-fsrs';
import type { Grade, MemoryCard } from './model';

const DAY_MS = 86_400_000;

const toFsrs = (c: MemoryCard): Card => ({
  due: new Date(c.due),
  stability: c.stability,
  difficulty: c.difficulty,
  scheduled_days: c.scheduledDays,
  learning_steps: c.learningSteps,
  reps: c.reps,
  lapses: c.lapses,
  state: c.state as State,
  last_review: c.lastReview ? new Date(c.lastReview) : undefined,
});

const fromFsrs = (c: Card): MemoryCard => ({
  due: c.due.toISOString(),
  stability: c.stability,
  difficulty: c.difficulty,
  scheduledDays: c.scheduled_days,
  learningSteps: c.learning_steps,
  reps: c.reps,
  lapses: c.lapses,
  state: c.state,
  ...(c.last_review ? { lastReview: c.last_review.toISOString() } : {}),
});

const GRADE: Record<Grade, FsrsGrade> = {
  again: Rating.Again,
  hard: Rating.Hard,
  good: Rating.Good,
  easy: Rating.Easy,
};

/** Ab diesem Abstand gilt ein häufiges Wort als „Fundament“ und braucht keine eigenen Karten mehr. */
export const FUNDAMENT_STABILITY_DAYS = 60;
/** Ab so vielen „vergessen“ gilt ein Wort als Problemwort. */
export const PROBLEM_LAPSES = 4;
/** Mitlernen in Sätzen zählt nur, wenn das Wort in diesem Zeitraum ohnehin fällig wäre. */
export const IMPLICIT_HORIZON_DAYS = 2;

export class MemoryScheduler {
  private readonly f;

  constructor(retention = 0.9) {
    // Lernschritte innerhalb eines Tages regelt die Sitzung selbst (Karte kommt nochmal dran),
    // FSRS plant nur in ganzen Tagen.
    this.f = fsrs({ request_retention: retention, enable_fuzz: true, enable_short_term: false });
  }

  newCard(now: Date): MemoryCard {
    return fromFsrs(createEmptyCard(now));
  }

  /** Ausdrückliche Wiederholung mit Selbstbewertung. */
  review(card: MemoryCard, grade: Grade, now: Date): MemoryCard {
    // Schutz gegen zurückgestellte Uhren: nie vor der letzten Wiederholung bewerten.
    const last = card.lastReview ? new Date(card.lastReview) : null;
    const at = last && last > now ? last : now;
    return fromFsrs(this.f.next(toFsrs(card), at, GRADE[grade]).card);
  }

  /**
   * Mitlernen in Sätzen: Ein bekanntes Wort kam in einem Satz vor.
   * - verstanden → zählt als *teilweise* Wiederholung („hard“), aber nur, wenn das Wort bald fällig ist
   *   (ein zu frühes Wiedersehen bringt fürs Gedächtnis kaum etwas)
   * - als unklar markiert → zählt als vergessen
   * Gibt `null` zurück, wenn sich nichts ändert.
   */
  implicit(card: MemoryCard, understood: boolean, now: Date): MemoryCard | null {
    if (!understood) return this.review(card, 'again', now);
    if (!this.isDue(card, now, IMPLICIT_HORIZON_DAYS)) return null;
    return this.review(card, 'hard', now);
  }

  /** „Kenn ich schon“: Wort bekommt sofort einen langen Abstand. */
  markKnown(now: Date): MemoryCard {
    const first = this.review(this.newCard(now), 'easy', now);
    const later = new Date(now.getTime() + first.scheduledDays * DAY_MS);
    // Zweite „leicht“-Bewertung, so als hätte man es beim nächsten Mal gewusst.
    const second = this.review(first, 'easy', later);
    return { ...second, due: new Date(now.getTime() + second.scheduledDays * DAY_MS).toISOString() };
  }

  /** Wahrscheinlichkeit (0–1), dass man es gerade noch weiß. */
  retrievability(card: MemoryCard, now: Date): number {
    if (card.state === 0) return 0;
    return this.f.retrievability(toFsrs(card), now);
  }

  isDue(card: MemoryCard, now: Date, horizonDays = 0): boolean {
    return new Date(card.due).getTime() <= now.getTime() + horizonDays * DAY_MS;
  }

  isProblem(card: MemoryCard): boolean {
    return card.lapses >= PROBLEM_LAPSES;
  }

  isStable(card: MemoryCard): boolean {
    return card.stability >= FUNDAMENT_STABILITY_DAYS;
  }
}
