// Zentraler App-Zustand (Svelte 5 Runes). Die UI liest von hier und ruft Aktionen auf;
// die eigentliche Lernlogik steckt in src/domain und bleibt frei von Svelte.
import { allLessons, getSentence, lessonsByArea, STAGE_SIZE, words } from '../content';
import { defaultState, type AppState, type Settings } from '../data/appState';
import { exportBackup, parseBackup } from '../data/backup';
import { IdbRecordingRepository, IdbStateRepository, MemoryStateRepository, requestPersistence, type RecordingRepository, type StateRepository } from '../data/storage';
import { itemId, type AreaId, type ItemId, type LearnerState } from '../domain/model';
import { lessonStates, type LessonState, type PrereqContext } from '../domain/prerequisites';
import { stages } from '../domain/progress';
import { MemoryScheduler } from '../domain/scheduler';
import { completeLesson, markWordsKnown, type ApplyContext } from '../domain/session';
import { applyRound, setMnemonic, type RoundResult } from '../domain/round';
import { completeStageLessons, type VocabLesson } from '../domain/lessons';
import { recordAnswer, setManual, type Prompt, type Verdict } from '../domain/conjugation';
import { recordBest } from '../domain/match';
import { dayKey } from '../domain/text';

const SAVE_DELAY_MS = 400;
const BACKUP_REMIND_DAYS = 14;
const BACKUP_REMIND_AFTER_WORDS = 20;

export class AppStore {
  /** Ganzer Zustand, wird bei jeder Änderung als neues Objekt ersetzt (keine tiefen Proxys) */
  state = $state.raw<AppState>(defaultState());
  ready = $state(false);
  /** Hinweis, falls nicht dauerhaft gespeichert werden kann */
  storageWarning = $state<string | null>(null);

  scheduler = $derived(new MemoryScheduler(this.state.settings.retention));
  learner = $derived(this.state.learner);
  settings = $derived(this.state.settings);
  stageList = $derived(stages(words, this.state.learner, STAGE_SIZE));
  learnedWords = $derived(words.filter((w) => this.state.learner.items[itemId('word', w.id)]).length);
  prereqCtx = $derived<PrereqContext>({
    isLessonDone: (id) => !!this.state.learner.lessons[id],
    isStageDone: (stage) => this.stageList.find((s) => s.stage === stage)?.done ?? false,
    learnedWords: this.learnedWords,
  });
  /** Tage, an denen gelernt wurde (für die Begrüßung) */
  daysLearned = $derived(this.state.learner.history.filter((d) => d.answers > 0).length);
  secondsToday = $derived(this.state.learner.history.find((d) => d.day === dayKey(new Date()))?.seconds ?? 0);

  recordings: RecordingRepository = new IdbRecordingRepository();
  private repo: StateRepository = new MemoryStateRepository();
  private timer: ReturnType<typeof setTimeout> | undefined;

  async init(): Promise<void> {
    try {
      if (typeof indexedDB === 'undefined') throw new Error('IndexedDB fehlt');
      const repo = new IdbStateRepository();
      this.state = await repo.load();
      this.repo = repo;
      void requestPersistence();
    } catch (e) {
      console.error(e);
      this.storageWarning = 'Dein Browser erlaubt hier kein dauerhaftes Speichern. Sichere deinen Fortschritt über „Backup exportieren“.';
    }
    addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') void this.flush();
    });
    this.ready = true;
  }

  // ───────────── Aktionen ─────────────

  ctx(now = new Date()): ApplyContext {
    return { now, scheduler: this.scheduler, sentence: getSentence };
  }

  setLearner(next: LearnerState): void {
    this.state = { ...this.state, learner: next };
    this.persist();
  }

  setSettings(patch: Partial<Settings>): void {
    this.state = { ...this.state, settings: { ...this.state.settings, ...patch } };
    this.persist();
  }

  finishOnboarding(): void {
    this.state = { ...this.state, onboarded: true };
    this.persist();
  }

  completeLesson(lessonId: string, via: 'lesson' | 'test', items: readonly ItemId[] = []): void {
    this.setLearner(completeLesson(this.state.learner, lessonId, via, items, this.ctx()));
  }

  markWordsKnown(ids: readonly string[]): void {
    this.setLearner(markWordsKnown(this.state.learner, ids, this.ctx()));
  }

  /** Stufen-Test bestanden: Wörter gelten als bekannt, Lektionen der Stufe als sicher */
  passStage(ids: readonly string[], lessons: readonly VocabLesson[]): void {
    const now = new Date();
    this.setLearner(completeStageLessons(markWordsKnown(this.state.learner, ids, this.ctx(now)), lessons, now));
  }

  finishRound(result: RoundResult): void {
    this.setLearner(applyRound(this.state.learner, result, this.ctx()));
  }

  setMnemonic(wordId: string, text: string): void {
    this.setLearner(setMnemonic(this.state.learner, wordId, text));
  }

  setConjugationChoice(kind: 'verbs' | 'tenses', patch: Record<string, boolean>): void {
    this.setLearner(setManual(this.state.learner, kind, patch));
  }

  recordConjugation(p: Prompt, verdict: Verdict): void {
    this.setLearner(recordAnswer(this.state.learner, p, verdict, new Date()));
  }

  /** Zuordnen-Runde fertig: gibt zurück, ob es die beste Runde für diese Einstellung war */
  recordMatch(key: string, mistakes: number, seconds: number): boolean {
    const r = recordBest(this.state.learner, key, mistakes, seconds);
    if (r.best) this.setLearner(r.state);
    return r.best;
  }

  isLessonDone(id: string): boolean {
    return !!this.state.learner.lessons[id];
  }

  lessonStates(area: keyof typeof lessonsByArea): Map<string, LessonState> {
    return lessonStates(lessonsByArea[area], this.prereqCtx);
  }

  /** Empfohlene Lektionen aller Bereiche, für die Startseite */
  recommended(): { lessonId: string; area: AreaId }[] {
    const out: { lessonId: string; area: AreaId }[] = [];
    for (const area of Object.keys(lessonsByArea) as (keyof typeof lessonsByArea)[]) {
      for (const [id, st] of this.lessonStates(area)) if (st.status === 'recommended') out.push({ lessonId: id, area });
    }
    return out;
  }

  exportBackup(): string {
    const text = exportBackup(this.state);
    this.state = { ...this.state, lastBackupAt: new Date().toISOString() };
    this.persist();
    return text;
  }

  /** Erinnerung, wenn es etwas zu sichern gibt und das letzte Backup lange her ist */
  backupDue(now = new Date()): boolean {
    if (this.learnedWords < BACKUP_REMIND_AFTER_WORDS) return false;
    const last = this.state.lastBackupAt ? new Date(this.state.lastBackupAt).getTime() : 0;
    return now.getTime() - last > BACKUP_REMIND_DAYS * 86_400_000;
  }

  importBackup(text: string): void {
    this.state = parseBackup(text);
    this.persist();
  }

  reset(): void {
    this.state = { ...defaultState(), onboarded: true, settings: this.state.settings };
    this.persist();
  }

  // ───────────── Speichern ─────────────

  private persist(): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.flush(), SAVE_DELAY_MS);
  }

  async flush(): Promise<void> {
    clearTimeout(this.timer);
    try {
      await this.repo.save(this.state);
    } catch (e) {
      console.error(e);
      this.storageWarning = 'Speichern fehlgeschlagen. Sichere deinen Fortschritt über „Backup exportieren“.';
    }
  }
}

export const app = new AppStore();

/** Lektion zu einer ID (alle Bereiche) */
export const lessonTitle = (id: string): string => allLessons.find((l) => l.id === id)?.title ?? id;
