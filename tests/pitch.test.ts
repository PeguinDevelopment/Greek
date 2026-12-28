import { describe, expect, it } from 'vitest';
import { normalizeContour, pitchTrack, syllables, targetContour } from '../src/domain/pitch';

function tone(hz: number, seconds: number, sr = 16000) {
  const out = new Float32Array(Math.floor(sr * seconds));
  for (let i = 0; i < out.length; i++) out[i] = 0.5 * Math.sin((2 * Math.PI * hz * i) / sr) + 0.2 * Math.sin((4 * Math.PI * hz * i) / sr);
  return out;
}

describe('Tonhöhe', () => {
  it('erkennt die Grundfrequenz eines Tons', () => {
    for (const hz of [110, 200, 320]) {
      const track = pitchTrack(tone(hz, 0.3), 16000).filter((x): x is number => x !== null);
      expect(track.length).toBeGreaterThan(5);
      const avg = track.reduce((a, b) => a + b, 0) / track.length;
      expect(Math.abs(avg - hz) / hz).toBeLessThan(0.03);
    }
  });
  it('liefert null bei Stille', () => {
    const s = new Float32Array(8000);
    s.set(tone(200, 0.2), 0);
    const track = pitchTrack(s, 16000);
    expect(track[track.length - 1]).toBeNull();
  });
  it('normalisiert auf 0–1 um den Median', () => {
    const c = normalizeContour([200, 200, 200, null, 200]);
    expect(c[0]).toBeCloseTo(0.5);
    expect(c[3]).toBeNull();
  });
});

describe('Melodie', () => {
  it('trennt Silben mit Betonung', () => {
    expect(syllables('καφέ').map((s) => s.stressed)).toEqual([false, true]);
    expect(syllables('γεια').length).toBe(1);
    expect(syllables('ευχαριστώ').length).toBe(4);
  });
  it('Ja-Nein-Frage steigt auf der letzten Betonung', () => {
    const q = targetContour('Θέλεις καφέ;', 'question');
    const s = targetContour('Θέλεις καφέ.', 'statement');
    expect(q[q.length - 1]).toBeGreaterThan(s[s.length - 1]!);
    expect(Math.max(...q)).toBe(q[3]);
  });
});

describe('Einsilbige Wörter', () => {
  it('γεια ist betont, σου lehnt sich an', () => {
    expect(syllables('Γεια σου!').map((s) => s.stressed)).toEqual([true, false]);
    expect(syllables('Τι κάνεις;').map((s) => s.stressed)).toEqual([true, true, false]);
  });
});
