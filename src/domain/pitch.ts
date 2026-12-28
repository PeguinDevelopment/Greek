// Tonhöhe für „Nachsprechen“: eigene Aufnahme als Kurve und stilisierte Zielkurve des Satzes.
// Reine Funktionen auf Zahlenarrays, damit sie ohne Browser testbar sind.

export interface PitchOptions {
  frame?: number;
  hop?: number;
  minHz?: number;
  maxHz?: number;
}

/**
 * Grundfrequenz pro Zeitfenster per normalisierter Autokorrelation.
 * Liefert null für stille oder stimmlose Fenster.
 */
export function pitchTrack(samples: Float32Array, sampleRate: number, opts: PitchOptions = {}): (number | null)[] {
  const frame = opts.frame ?? 1024;
  const hop = opts.hop ?? 256;
  const minLag = Math.floor(sampleRate / (opts.maxHz ?? 500));
  const maxLag = Math.min(frame - 1, Math.ceil(sampleRate / (opts.minHz ?? 75)));
  let peak = 0;
  for (let i = 0; i < samples.length; i++) peak = Math.max(peak, Math.abs(samples[i]!));
  const silence = Math.max(0.01, peak * 0.08);
  const out: (number | null)[] = [];

  for (let start = 0; start + frame <= samples.length; start += hop) {
    let energy = 0;
    for (let i = start; i < start + frame; i++) energy += samples[i]! * samples[i]!;
    const rms = Math.sqrt(energy / frame);
    if (rms < silence) {
      out.push(null);
      continue;
    }
    let bestLag = -1;
    let best = 0;
    const corr = new Float32Array(maxLag + 2);
    for (let lag = minLag; lag <= maxLag + 1; lag++) {
      let sum = 0;
      let e1 = 0;
      let e2 = 0;
      const n = frame - lag;
      for (let i = 0; i < n; i++) {
        const a = samples[start + i]!;
        const b = samples[start + i + lag]!;
        sum += a * b;
        e1 += a * a;
        e2 += b * b;
      }
      corr[lag] = e1 > 0 && e2 > 0 ? sum / Math.sqrt(e1 * e2) : 0;
    }
    // erstes deutliches Maximum (vermeidet Oktavfehler nach unten)
    const threshold = 0.9 * Math.max(...corr.slice(minLag, maxLag + 1));
    for (let lag = minLag + 1; lag <= maxLag; lag++) {
      const c = corr[lag]!;
      if (c >= threshold && c >= corr[lag - 1]! && c >= corr[lag + 1]!) {
        bestLag = lag;
        best = c;
        break;
      }
    }
    if (bestLag < 0 || best < 0.5) {
      out.push(null);
      continue;
    }
    // parabolische Interpolation für Genauigkeit unter einem Sample
    const y0 = corr[bestLag - 1]!;
    const y1 = corr[bestLag]!;
    const y2 = corr[bestLag + 1]!;
    const denom = y0 - 2 * y1 + y2;
    const shift = denom !== 0 ? (0.5 * (y0 - y2)) / denom : 0;
    out.push(sampleRate / (bestLag + shift));
  }
  return out;
}

/** Hz → Halbtöne relativ zum Median, geglättet und auf 0–1 skaliert (für die Anzeige). */
export function normalizeContour(track: readonly (number | null)[]): (number | null)[] {
  const voiced = track.filter((x): x is number => x !== null).sort((a, b) => a - b);
  if (voiced.length === 0) return track.map(() => null);
  const median = voiced[Math.floor(voiced.length / 2)]!;
  const st = track.map((x) => (x === null ? null : 12 * Math.log2(x / median)));
  // Ausreißer (Oktavsprünge) entfernen, dann gleitender Mittelwert über 3
  const clean = st.map((x) => (x === null || Math.abs(x) > 9 ? null : x));
  const smooth = clean.map((x, i) => {
    if (x === null) return null;
    const near = [clean[i - 1], x, clean[i + 1]].filter((v): v is number => v !== null && v !== undefined);
    return near.reduce((a, b) => a + b, 0) / near.length;
  });
  // ±6 Halbtöne auf 0–1
  return smooth.map((x) => (x === null ? null : Math.min(1, Math.max(0, 0.5 + x / 12))));
}

export interface Syllable {
  text: string;
  stressed: boolean;
}

const VOWELS = 'αεηιουωάέήίόύώϊϋΐΰ';
/** Einsilbige Wörter, die sich an das Nachbarwort anlehnen und unbetont sind */
const CLITICS = new Set(['ο', 'η', 'το', 'τα', 'τον', 'την', 'τη', 'της', 'του', 'των', 'οι', 'μου', 'σου', 'μας', 'σας', 'τους', 'με', 'σε', 'σ', 'να', 'θα', 'δεν', 'μη', 'μην', 'και', 'κι', 'στο', 'στη', 'στην', 'στον', 'στα', 'στις', 'στους', 'απ', 'για', 'ως']);
const DIGRAPHS = ['ου', 'ού', 'αι', 'αί', 'ει', 'εί', 'οι', 'οί', 'υι', 'αυ', 'αύ', 'ευ', 'εύ'];

/** Grobe Silbentrennung nach Vokalgruppen, für die Melodiekurve ausreichend. */
export function syllables(sentence: string): Syllable[] {
  const out: Syllable[] = [];
  for (const raw of sentence.toLowerCase().split(/\s+/)) {
    const word = raw.replace(/[^\p{Script=Greek}]/gu, '');
    let i = 0;
    let current = '';
    const nuclei: { text: string; stressed: boolean }[] = [];
    while (i < word.length) {
      const two = word.slice(i, i + 2);
      if ((two === 'ει' || two === 'οι') && current !== '' && word[i + 2] && VOWELS.includes(word[i + 2]!)) {
        // unbetontes ει/οι vor Vokal ist nur ein Gleitlaut: γεια = „ja“
        current += two;
        i += 2;
      } else if (DIGRAPHS.includes(two)) {
        nuclei.push({ text: current + two, stressed: /[άέήίόύώΐΰ]/.test(two) });
        current = '';
        i += 2;
      } else if (VOWELS.includes(word[i]!)) {
        // ι/υ vor Vokal ohne Akzent (γεια, μια, ιά) bildet keine eigene Silbe
        const next = word[i + 1];
        if ((word[i] === 'ι' || word[i] === 'υ') && next && VOWELS.includes(next) && current !== '') {
          current += word[i];
          i += 1;
          continue;
        }
        nuclei.push({ text: current + word[i], stressed: /[άέήίόύώΐΰ]/.test(word[i]!) });
        current = '';
        i += 1;
      } else {
        current += word[i];
        i += 1;
      }
    }
    if (current && nuclei.length) nuclei[nuclei.length - 1]!.text += current;
    // einsilbige Wörter ohne Akzent sind betont, außer sie lehnen sich an (Artikel, kurze Pronomen …)
    if (nuclei.length === 1 && !nuclei[0]!.stressed && !CLITICS.has(word)) nuclei[0]!.stressed = true;
    out.push(...nuclei);
  }
  return out;
}

/**
 * Stilisierte Zielkurve (0–1) mit einem Punkt pro Silbe.
 * Aussage: leicht fallend, betonte Silben höher, am Ende tief.
 * Ja-Nein-Frage: Anstieg auf der letzten betonten Silbe, danach kurz fallend.
 */
export function targetContour(sentence: string, kind: 'statement' | 'question' | 'exclamation'): number[] {
  const syl = syllables(sentence);
  if (syl.length === 0) return [];
  const lastStress = syl.map((s) => s.stressed).lastIndexOf(true);
  const startsWithQuestionWord = /^(τι|πού|πώς|πότε|γιατί|ποιος|ποια|ποιο|πόσο)\b/iu.test(sentence.trim());
  return syl.map((s, i) => {
    const t = syl.length > 1 ? i / (syl.length - 1) : 0;
    let y = 0.55 - 0.15 * t; // Deklination
    if (s.stressed) y += 0.15;
    if (kind === 'question' && !startsWithQuestionWord) {
      if (i === lastStress) y = 0.9;
      else if (i > lastStress) y = 0.65;
    } else if (i === syl.length - 1 && !s.stressed) y = 0.25;
    if (kind === 'exclamation' && s.stressed && i === syl.map((x) => x.stressed).indexOf(true)) y += 0.1;
    return Math.min(1, Math.max(0, y));
  });
}
