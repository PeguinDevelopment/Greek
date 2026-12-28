// Vorlesen: zuerst vorab erzeugte Aufnahmen (public/audio, siehe pipeline/speech.py),
// sonst die griechische Stimme des Geräts (Web Speech API).
// Für das Hörtraining (HVPT) wechseln die Stimmen, wenn mehrere vorhanden sind.
import recordings from '../content/generated/audio.json';
import { speechKey } from '../domain/text';

/** Schlüssel → vorhandene Stimmen ("f" Athina, "m" Nestoras) */
const audioFiles = recordings as Record<string, string>;
/** Tempo, in dem die Aufnahmen gesprochen sind (entspricht dem Standard-Sprechtempo) */
const RECORDED_RATE = 0.9;

export interface SpeakOptions {
  rate?: number;
  /** andere Stimme als zuletzt (Hörtraining) */
  vary?: boolean;
  /** eigene Aufnahme statt synthetischer Stimme */
  recording?: Blob;
}

export interface Speaker {
  readonly available: boolean;
  speak(text: string, opts?: SpeakOptions): Promise<void>;
  stop(): void;
  voiceCount(): number;
  /** Anzahl Texte mit vorab erzeugter Aufnahme */
  recordingCount(): number;
  /** Aufnahmen im Hintergrund laden, damit sie auch offline da sind (der Service Worker speichert sie) */
  prefetch(texts: readonly string[]): void;
}

class BrowserSpeaker implements Speaker {
  private voices: SpeechSynthesisVoice[] = [];
  private turn = 0;
  private fileTurn = 0;
  private audio: HTMLAudioElement | undefined;

  constructor() {
    if (!this.available) return;
    const load = () => {
      this.voices = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('el'));
      // natürlich klingende Stimmen (online, „Natural“) zuerst
      this.voices.sort((a, b) => score(b) - score(a));
    };
    load();
    speechSynthesis.addEventListener?.('voiceschanged', load);
  }

  get available(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  voiceCount(): number {
    return this.voices.length;
  }

  recordingCount(): number {
    return Object.keys(audioFiles).length;
  }

  prefetch(texts: readonly string[]): void {
    if (typeof fetch === 'undefined') return;
    const urls = [...new Set(texts)].flatMap((t) => {
      const key = speechKey(t);
      return [...(audioFiles[key] ?? '')].map((v) => `./audio/${key}-${v}.mp3`);
    });
    // nacheinander, damit die erste Aufnahme der Runde nicht warten muss
    void urls.reduce((p, url) => p.then(() => fetch(url).then(() => undefined, () => undefined)), Promise.resolve());
  }

  speak(text: string, opts: SpeakOptions = {}): Promise<void> {
    this.stop();
    if (opts.recording) return this.play(URL.createObjectURL(opts.recording), 1, true).then(() => undefined);
    const key = speechKey(text);
    const voices = audioFiles[key];
    if (voices) {
      if (opts.vary) this.fileTurn++;
      const voice = voices[this.fileTurn % voices.length]!;
      const rate = (opts.rate ?? RECORDED_RATE) / RECORDED_RATE;
      return this.play(`./audio/${key}-${voice}.mp3`, rate).then((ok) => (ok ? undefined : this.synth(text, opts)));
    }
    return this.synth(text, opts);
  }

  private synth(text: string, opts: SpeakOptions): Promise<void> {
    if (!this.available) return Promise.resolve();
    return new Promise((resolve) => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'el-GR';
      u.rate = opts.rate ?? 0.9;
      if (this.voices.length > 0) {
        if (opts.vary) this.turn = (this.turn + 1) % this.voices.length;
        u.voice = this.voices[opts.vary ? this.turn : 0]!;
        // leichte Variation der Tonhöhe, falls es nur eine Stimme gibt
        if (opts.vary && this.voices.length === 1) u.pitch = [1, 0.85, 1.15][this.turn++ % 3]!;
      }
      u.onend = () => resolve();
      u.onerror = () => resolve();
      speechSynthesis.speak(u);
    });
  }

  /** Spielt eine Datei ab. `false`, wenn sie nicht geladen werden konnte (dann übernimmt die Gerätestimme). */
  private play(url: string, rate: number, revoke = false): Promise<boolean> {
    return new Promise((resolve) => {
      const audio = new Audio(url);
      audio.playbackRate = Math.min(2, Math.max(0.5, rate));
      audio.preservesPitch = true;
      this.audio = audio;
      let started = false;
      const done = (ok: boolean) => {
        if (revoke) URL.revokeObjectURL(url);
        if (this.audio === audio) this.audio = undefined;
        resolve(ok);
      };
      audio.onplaying = () => (started = true);
      audio.onended = () => done(true);
      audio.onerror = () => done(started);
      audio.onpause = () => {
        if (audio.ended) return;
        done(true); // gestoppt (stop()): nicht auf die Gerätestimme ausweichen
      };
      // AbortError: durch stop() unterbrochen; sonst (z. B. Autoplay gesperrt) die Gerätestimme versuchen
      audio.play().catch((e: unknown) => done(e instanceof DOMException && e.name === 'AbortError'));
    });
  }

  stop(): void {
    if (this.available) speechSynthesis.cancel();
    this.audio?.pause();
    this.audio = undefined;
  }
}

function score(v: SpeechSynthesisVoice): number {
  const n = v.name.toLowerCase();
  return (n.includes('natural') || n.includes('neural') ? 4 : 0) + (n.includes('google') ? 2 : 0) + (v.localService ? 0 : 1);
}

export const speaker: Speaker = new BrowserSpeaker();
