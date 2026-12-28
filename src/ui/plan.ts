// Tagesplan aus dem aktuellen App-Zustand (für Startseite und Lernsitzung).
import { sentences, words } from '../content';
import { itemId } from '../domain/model';
import { planSession, type SessionPlan } from '../domain/planner';
import { recentAccuracy } from '../domain/session';
import type { AppStore } from '../stores/app.svelte';

export function todaysPlan(app: AppStore, now = new Date(), extraNew = 0): SessionPlan {
  const learner = app.learner;
  const spentMinutes = Math.floor(app.secondsToday / 60);
  return planSession({
    now,
    // bereits heute gelernte Zeit abziehen, aber immer etwas anbieten
    minutes: Math.max(5, app.settings.minutesPerDay - spentMinutes),
    words,
    sentences,
    state: learner,
    scheduler: app.scheduler,
    recentAccuracy: recentAccuracy(learner.history, now),
    targetRetention: app.settings.retention,
    extraNew,
  });
}

/** Zusätzliche neue Wörter pro „Noch eine Runde“ */
export const EXTRA_ROUND = 5;

/** Gibt es überhaupt noch Wörter, die neu gelernt werden können? */
export const hasUnlearnedWords = (app: AppStore): boolean => words.some((w) => !app.learner.items[itemId('word', w.id)]);
