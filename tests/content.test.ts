import { describe, expect, it } from 'vitest';
import { WORD_IMAGES } from '../src/content/images';
import {
  allLessons, alphabetLessons, familySituations, getLesson, getSentence, getWord, grammarLessons, letters, sentences, shadowLessons, soundSets, STAGE_SIZE, words,
} from '../src/content';
import { stages } from '../src/domain/progress';
import { emptyLearner } from '../src/data/appState';
import { tokenize } from '../src/domain/text';

const wordById = new Map(words.map((w) => [w.id, w]));

/** Silbenkerne grob zählen: aufeinanderfolgende Vokale zählen als einer (unterschätzt, nie überschätzt) */
function vowelGroups(word: string): number {
  const base = word.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  return (base.match(/[αεηιουω]+/g) ?? []).length;
}
const hasAccent = (word: string) => /[\u0301\u0344]/.test(word.normalize('NFD'));

/** Alle griechischen Texte, die als echte Sprache angezeigt oder vorgelesen werden */
function greekTexts(): string[] {
  return [
    ...sentences.map((s) => s.gr),
    ...words.map((w) => w.gr),
    ...grammarLessons.flatMap((l) => [...l.checks.map((c) => c.audio), ...l.production.map((p) => p.gr)]),
    ...familySituations.flatMap((f) => f.lines.map((l) => l.gr)),
    ...alphabetLessons.flatMap((l) => l.read.map((r) => r.gr)),
  ];
}

describe('Wörter', () => {
  it('haben eindeutige IDs und Ränge', () => {
    expect(new Set(words.map((w) => w.id)).size).toBe(words.length);
    expect(new Set(words.map((w) => w.rank)).size).toBe(words.length);
  });
  it('Wortstufen sind voll, nur die letzte darf kürzer sein (Familien-Wörter zählen nicht mit)', () => {
    const list = stages(words, emptyLearner(), STAGE_SIZE);
    expect(list.length).toBeGreaterThan(2);
    for (const s of list.slice(0, -1)) expect(s.total, `Stufe ${s.stage}`).toBe(STAGE_SIZE);
  });
  it('Nomen haben ein Genus', () => {
    for (const w of words.filter((x) => x.pos === 'noun')) expect(w.gender, w.id).toBeDefined();
  });
});

describe('Sätze', () => {
  it('haben eindeutige IDs', () => {
    expect(new Set(sentences.map((s) => s.id)).size).toBe(sentences.length);
  });
  it('nennen zu jedem Wort genau eine bekannte Wort-ID', () => {
    for (const s of sentences) {
      expect(tokenize(s.gr).length, `${s.id} ${s.gr}`).toBe(s.lemmas.length);
      for (const l of s.lemmas) expect(wordById.has(l), `${s.id}: ${l}`).toBe(true);
    }
  });
  it('jedes Wort hat einen Einführungssatz mit nur einem neuen Wort (i+1)', () => {
    for (const w of words) {
      const intro = sentences.find((s) => s.lemmas.includes(w.id) && s.lemmas.every((l) => wordById.get(l)!.rank <= w.rank));
      expect(intro, `kein Einführungssatz für ${w.id}`).toBeDefined();
    }
  });
  it('jedes Wort kommt in mindestens zwei Sätzen vor (Einführung und Übung)', () => {
    for (const w of words) expect(sentences.filter((s) => s.lemmas.includes(w.id)).length, w.id).toBeGreaterThanOrEqual(2);
  });
});

describe('Betonungszeichen', () => {
  // Wörter ohne Akzent trotz mehrerer Vokalgruppen gibt es kaum; einsilbige brauchen keinen
  const exceptions = new Set<string>([]);
  it('mehrsilbige Wörter tragen einen Akzent', () => {
    const missing: string[] = [];
    for (const text of greekTexts()) {
      for (const { word } of tokenize(text)) {
        if (!/\p{Script=Greek}/u.test(word) || exceptions.has(word.toLowerCase())) continue;
        // Großgeschriebene Wörter am Satzanfang tragen den Akzent links vom Buchstaben – NFD zeigt ihn trotzdem
        if (vowelGroups(word) >= 2 && !hasAccent(word)) missing.push(`${word} (${text})`);
      }
    }
    expect(missing).toEqual([]);
  });
});

describe('Lektionen', () => {
  it('haben eindeutige IDs über alle Bereiche', () => {
    expect(new Set(allLessons.map((l) => l.id)).size).toBe(allLessons.length);
  });
  it('Voraussetzungen verweisen auf existierende Lektionen', () => {
    for (const l of allLessons) {
      for (const p of l.prereqs) if (p.kind === 'lesson') expect(getLesson(p.id), `${l.id} → ${p.id}`).toBeDefined();
    }
  });
  it('Links in Grammatik-Lektionen zeigen auf existierende Lektionen', () => {
    for (const l of grammarLessons) for (const b of l.blocks) if (b.type === 'link') expect(getLesson(b.lessonId), b.lessonId).toBeDefined();
  });
  it('Hör-Checks haben gültige Antworten', () => {
    for (const l of grammarLessons) for (const c of l.checks) expect(c.answer, c.audio).toBeLessThan(c.options.length);
    for (const s of soundSets) for (const i of s.items) if (i.kind === 'identify') expect(i.answer, i.gr).toBeLessThan(i.options.length);
  });
  it('Alphabet-Lektionen verweisen auf existierende Buchstaben, jeder Buchstabe kommt vor', () => {
    const ids = new Set(letters.map((l) => l.id));
    const used = alphabetLessons.flatMap((l) => l.letters);
    for (const id of used) expect(ids.has(id), id).toBe(true);
    for (const id of ids) expect(used.includes(id), id).toBe(true);
    expect(letters.filter((l) => l.id.length === 1).length).toBe(24);
  });
  it('Nachsprechen verweist auf existierende Sätze', () => {
    for (const l of shadowLessons) for (const id of l.sentenceIds) expect(getSentence(id), id).toBeDefined();
  });
});

describe('Bilder', () => {
  it('jedes Bild gehört zu einem Wort und liegt als Datei vor', () => {
    const files = new Set(Object.keys(import.meta.glob('../public/img/*.svg')));
    for (const [id, code] of Object.entries(WORD_IMAGES)) {
      expect(getWord(id), id).toBeDefined();
      expect(files.has(`../public/img/${code}.svg`), code).toBe(true);
    }
  });
  it('kein Bild doppelt (sonst wären Bild-Aufgaben mehrdeutig)', () => {
    const codes = Object.values(WORD_IMAGES);
    expect(new Set(codes).size).toBe(codes.length);
  });
});
