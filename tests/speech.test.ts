import { describe, expect, it } from 'vitest';
import audio from '../src/content/generated/audio.json';
import { speechKey, speechText } from '../src/domain/text';

describe('Aufnahmen', () => {
  it('Schlüssel stimmt mit pipeline/speech.py überein', () => {
    // Wert aus: python -c "import speech; print(speech.speech_key('Γεια σου! Τι κάνεις;'))"
    expect(speechKey('Γεια σου! Τι κάνεις;')).toBe('dde55969');
    expect(speechKey('  Γεια   σου! Τι κάνεις; ')).toBe('dde55969');
  });
  it('Text wird für den Vergleich vereinheitlicht (NFC, Leerzeichen)', () => {
    expect(speechText('ά'.normalize('NFD') + '  β ')).toBe('ά β');
  });
  it('Liste der Aufnahmen nennt nur Stimmen f und m', () => {
    for (const [key, voices] of Object.entries(audio as Record<string, string>)) {
      expect(key).toMatch(/^[0-9a-f]{8}$/);
      expect(voices).toMatch(/^(f|m|fm)$/);
    }
  });
});
