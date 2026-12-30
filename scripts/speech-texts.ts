// Sammelt alle griechischen Texte, die die App vorliest, für die Aufnahmen (pipeline/speech.py).
// Aufruf: npm run speech-texts  → pipeline/build/speech-texts.json
// voices: "both" = beide Stimmen (Wörter und Hörübungen mit wechselnden Stimmen), "one" = eine Stimme.
import { mkdirSync, writeFileSync } from 'node:fs';
import {
  alphabetLessons, familySituations, familyTasks, grammarLessons, letters, sentences, soundSets, verbs, verbTexts, words,
} from '../src/content';
import { speechText } from '../src/domain/text';
import { plainRich } from '../src/ui/rich';

type Voices = 'one' | 'both';
const out = new Map<string, Voices>();
const add = (text: string, voices: Voices) => {
  const t = speechText(plainRich(text));
  if (!t || !/\p{Script=Greek}/u.test(t)) return;
  if (out.get(t) !== 'both') out.set(t, voices);
};

const article = { m: 'ο', f: 'η', n: 'το' } as const;
for (const w of words) {
  add(w.gr, 'both');
  if (w.gender) add(`${article[w.gender]} ${w.gr}`, 'both');
}
for (const s of sentences) add(s.gr, 'one');
for (const l of letters) {
  add(l.example.gr, 'both');
  add(l.sample, 'both');
}
for (const l of alphabetLessons) for (const r of l.read) add(r.gr, 'both');
for (const l of grammarLessons) {
  for (const c of l.checks) add(c.audio, 'both');
  for (const p of l.production) add(p.gr, 'one');
  for (const b of l.blocks) if (b.type === 'example') add(b.gr, 'one');
}
for (const s of soundSets) {
  for (const it of s.items) {
    if (it.kind === 'pair') { add(it.a.gr, 'both'); add(it.b.gr, 'both'); }
    else if (it.kind === 'identify') add(it.gr, 'both');
    else if (it.kind === 'spoken') add(it.written, 'one');
    else if (it.kind === 'north') add(it.standard, 'one');
  }
}
for (const f of familySituations) for (const l of f.lines) add(l.gr, 'one');
for (const t of familyTasks) add(t.gr, 'one');
for (const v of verbs) for (const t of verbTexts(v)) add(t, 'one');

mkdirSync('pipeline/build', { recursive: true });
const list = [...out].map(([text, voices]) => ({ text, voices }));
writeFileSync('pipeline/build/speech-texts.json', JSON.stringify(list, null, 0));
console.log(`${list.length} Texte (${list.filter((x) => x.voices === 'both').length} mit beiden Stimmen)`);
