// Tagesplan aus dem aktuellen App-Zustand (für Startseite und Lernsitzung).
import { sentences, words } from '../content';
import { planSession, type SessionPlan } from '../domain/planner';
import { recentAccuracy } from '../domain/session';
import type { AppStore } from '../stores/app.svelte';

export function todaysPlan(app: AppStore, now = new Date()): SessionPlan {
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
  });
}
