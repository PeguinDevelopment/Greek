// Sprachaufnahme über das Mikrofon. Liefert die Aufnahme als Blob (zum Abspielen/Speichern)
// und als Samples (für die Tonhöhenkurve).

export interface Recording {
  blob: Blob;
  samples: Float32Array;
  sampleRate: number;
}

export const canRecord = (): boolean =>
  typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';

export class Recorder {
  private media: MediaRecorder | undefined;
  private stream: MediaStream | undefined;
  private chunks: Blob[] = [];

  get recording(): boolean {
    return this.media?.state === 'recording';
  }

  async start(): Promise<void> {
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    this.chunks = [];
    this.media = new MediaRecorder(this.stream);
    this.media.ondataavailable = (e) => {
      if (e.data.size > 0) this.chunks.push(e.data);
    };
    this.media.start();
  }

  stop(): Promise<Recording> {
    const media = this.media;
    if (!media) return Promise.reject(new Error('Keine Aufnahme aktiv'));
    return new Promise((resolve, reject) => {
      media.onstop = async () => {
        this.stream?.getTracks().forEach((t) => t.stop());
        const blob = new Blob(this.chunks, { type: media.mimeType || 'audio/webm' });
        try {
          resolve({ blob, ...(await decode(blob)) });
        } catch (e) {
          reject(e);
        }
      };
      media.stop();
    });
  }

  cancel(): void {
    if (this.recording) this.media?.stop();
    this.stream?.getTracks().forEach((t) => t.stop());
    this.media = undefined;
  }
}

/** Audio dekodieren und auf 16 kHz mono bringen (reicht für die Tonhöhe, spart Rechenzeit) */
export async function decode(blob: Blob): Promise<{ samples: Float32Array; sampleRate: number }> {
  const ctx = new AudioContext();
  try {
    const buf = await ctx.decodeAudioData(await blob.arrayBuffer());
    const rate = 16000;
    const offline = new OfflineAudioContext(1, Math.ceil(buf.duration * rate), rate);
    const src = offline.createBufferSource();
    src.buffer = buf;
    src.connect(offline.destination);
    src.start();
    const out = await offline.startRendering();
    return { samples: out.getChannelData(0), sampleRate: rate };
  } finally {
    void ctx.close();
  }
}
