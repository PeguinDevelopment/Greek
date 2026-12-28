// Backup als JSON-Datei: Export und Import des Fortschritts (ohne Aufnahmen).
import { migrate, StateFormatError, type AppState } from './appState';

const APP_ID = 'koukos-griechisch';

interface BackupFile {
  app: typeof APP_ID;
  exportedAt: string;
  state: AppState;
}

export function exportBackup(state: AppState, now = new Date()): string {
  const file: BackupFile = { app: APP_ID, exportedAt: now.toISOString(), state };
  return JSON.stringify(file, null, 1);
}

export function backupFileName(now = new Date()): string {
  return `koukos-backup-${now.toISOString().slice(0, 10)}.json`;
}

export function parseBackup(text: string): AppState {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new StateFormatError('Die Datei ist kein gültiges Backup (kein JSON).');
  }
  if (typeof data !== 'object' || data === null || (data as { app?: unknown }).app !== APP_ID) {
    throw new StateFormatError('Die Datei ist kein Backup dieser App.');
  }
  return migrate((data as BackupFile).state);
}
