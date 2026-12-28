// Vorlesen über die Web Speech API mit griechischer Stimme.
// Für das Hörtraining (HVPT) wechseln die Stimmen, wenn mehrere vorhanden sind.
// Später ersetzbar durch vorab erzeugte Audiodateien: die UI nutzt nur diese Schnittstelle.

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
}

class BrowserSpeaker implements Speaker {
  private voices: SpeechSynthesisVoice[] = [];
  private turn = 0;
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

  speak(text: string, opts: SpeakOptions = {}): Promise<void> {
    this.stop();
    if (opts.recording) return this.play(opts.recording);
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

  private play(blob: Blob): Promise<void> {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      this.audio = audio;
      const done = () => {
        URL.revokeObjectURL(url);
        resolve();
      };
      audio.onended = done;
      audio.onerror = done;
      audio.play().catch(done);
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
