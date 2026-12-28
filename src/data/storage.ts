// Dauerhafte Speicherung im Browser (IndexedDB). Zwei Ablagen:
//  - state:      der AppState unter einem festen Schlüssel
//  - recordings: Sprachaufnahmen (z. B. vom Partner), Schlüssel = Satz- oder Wort-ID
import { defaultState, migrate, type AppState } from './appState';

const DB_NAME = 'koukos';
const DB_VERSION = 1;
const STATE_KEY = 'current';

export interface StateRepository {
  load(): Promise<AppState>;
  save(state: AppState): Promise<void>;
}

export interface RecordingRepository {
  get(key: string): Promise<Blob | undefined>;
  put(key: string, audio: Blob): Promise<void>;
  remove(key: string): Promise<void>;
  keys(): Promise<string[]>;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('state')) db.createObjectStore('state');
      if (!db.objectStoreNames.contains('recordings')) db.createObjectStore('recordings');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

class IdbStore {
  private db: Promise<IDBDatabase> | undefined;
  constructor(private readonly name: 'state' | 'recordings') {}
  private async store(mode: IDBTransactionMode) {
    this.db ??= openDb();
    return (await this.db).transaction(this.name, mode).objectStore(this.name);
  }
  async get<T>(key: string) {
    return request((await this.store('readonly')).get(key)) as Promise<T | undefined>;
  }
  async put(key: string, value: unknown) {
    await request((await this.store('readwrite')).put(value, key));
  }
  async remove(key: string) {
    await request((await this.store('readwrite')).delete(key));
  }
  async keys() {
    return (await request((await this.store('readonly')).getAllKeys())).map(String);
  }
}

export class IdbStateRepository implements StateRepository {
  private readonly store = new IdbStore('state');
  async load(): Promise<AppState> {
    const raw = await this.store.get<unknown>(STATE_KEY);
    if (raw === undefined) return defaultState();
    try {
      return migrate(raw);
    } catch (e) {
      // Beschädigter Stand: nicht überschreiben, sondern sichern und neu beginnen
      await this.store.put(`broken-${Date.now()}`, raw);
      console.error('Speicherstand beschädigt, neu begonnen', e);
      return defaultState();
    }
  }
  async save(state: AppState): Promise<void> {
    // $state-Proxys und Ähnliches in reine Daten umwandeln
    await this.store.put(STATE_KEY, JSON.parse(JSON.stringify(state)));
  }
}

export class IdbRecordingRepository implements RecordingRepository {
  private readonly store = new IdbStore('recordings');
  get(key: string) {
    return this.store.get<Blob>(key);
  }
  put(key: string, audio: Blob) {
    return this.store.put(key, audio);
  }
  remove(key: string) {
    return this.store.remove(key);
  }
  keys() {
    return this.store.keys();
  }
}

/** Speicher ohne Browser (Tests, Notfall wenn IndexedDB fehlt, z. B. privater Modus) */
export class MemoryStateRepository implements StateRepository {
  constructor(private state: AppState = defaultState()) {}
  async load() {
    return structuredClone(this.state);
  }
  async save(state: AppState) {
    this.state = structuredClone(state);
  }
}

/** Den Browser bitten, die Daten nicht bei Speicherknappheit zu löschen */
export async function requestPersistence(): Promise<boolean> {
  try {
    return (await navigator.storage?.persist?.()) ?? false;
  } catch {
    return false;
  }
}
