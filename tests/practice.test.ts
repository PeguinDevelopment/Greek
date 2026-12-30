// Konjugations-Training, Verbtabellen und Alphabet-Memory.
import { describe, expect, it } from 'vitest';
import { getVerb, letterKind, letters, formOf, verbs, words } from '../src/content';
import { emptyLearner } from '../src/data/appState';
import { checkAnswer, countToday, nextPrompt, optionsFor, promptPool, recordAnswer, setManual, tenseActive, verbActive, weakest, type Prompt } from '../src/domain/conjugation';
import { buildDeck, isPair, recordBest } from '../src/domain/memory';
import { itemId } from '../src/domain/model';
import { MemoryScheduler } from '../src/domain/scheduler';

const t0 = new Date('2027-01-04T08:00:00');
function rng(seed = 1) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

describe('Verbtabellen', () => {
  it('gehören zu Verben aus dem Wortschatz', () => {
    const ids = new Set(words.filter((w) => w.pos === 'verb').map((w) => w.id));
    for (const v of verbs) expect(ids.has(v.id), v.id).toBe(true);
    expect(verbs.length).toBeGreaterThan(100);
  });
  it('haben das Präsens vollständig', () => {
    for (const v of verbs) for (let p = 0; p < 6; p++) expect(formOf(v, 'present', p), `${v.id} ${p}`).toBeDefined();
  });
  it('markieren typische Unregelmäßigkeiten und lassen regelmäßige Verben unmarkiert', () => {
    expect(formOf(getVerb('leo')!, 'aorist', 0)).toEqual({ text: 'είπα', irregular: true });
    expect(formOf(getVerb('vlepo')!, 'futSimple', 0)).toEqual({ text: 'θα δω', irregular: true });
    expect(getVerb('grafo')!.irregular).toBe(false);
    expect(formOf(getVerb('grafo')!, 'aorist', 0)).toEqual({ text: 'έγραψα', irregular: false });
  });
  it('Befehlsform nur für du und ihr', () => {
    expect(formOf(getVerb('grafo')!, 'imperative', 1)?.text).toBe('γράψε');
    expect(formOf(getVerb('grafo')!, 'imperative', 0)).toBeUndefined();
  });
});

describe('Konjugations-Training', () => {
  it('Verben automatisch aktiv, sobald gelernt; Haken von Hand haben Vorrang', () => {
    let st = emptyLearner();
    expect(verbActive(st, 'grafo')).toBe(false);
    st.items[itemId('word', 'grafo')] = { card: new MemoryScheduler().newCard(t0), introducedAt: t0.toISOString() };
    expect(verbActive(st, 'grafo')).toBe(true);
    st = setManual(st, 'verbs', { grafo: false });
    expect(verbActive(st, 'grafo')).toBe(false);
  });
  it('Zeiten automatisch aktiv nach der Grammatik-Lektion', () => {
    const st = emptyLearner();
    expect(tenseActive(st, 'aorist')).toBe(false);
    st.lessons.g6 = { completedAt: t0.toISOString(), via: 'lesson' };
    expect(tenseActive(st, 'aorist')).toBe(true);
    expect(tenseActive(st, 'imperative')).toBe(true);
    expect(tenseActive(setManual(st, 'tenses', { aorist: false }), 'aorist')).toBe(false);
  });
  it('Antwort prüfen: Akzent falsch = fast richtig, θα/να darf fehlen', () => {
    expect(checkAnswer('έγραψα', 'έγραψα')).toBe('right');
    expect(checkAnswer(' Έγραψα ', 'έγραψα')).toBe('right');
    expect(checkAnswer('εγραψα', 'έγραψα')).toBe('accent');
    expect(checkAnswer('γράψω', 'θα γράψω')).toBe('right');
    expect(checkAnswer('θα γραψω', 'θα γράψω')).toBe('accent');
    expect(checkAnswer('γράφω', 'θα γράψω')).toBe('wrong');
    expect(checkAnswer('γραφεισ', 'γράφεις')).toBe('accent');
  });
  it('Abfragen mischen: nie zweimal hintereinander dasselbe Verb', () => {
    const pool = promptPool([getVerb('grafo')!, getVerb('leo')!, getVerb('kano')!], ['present', 'aorist']);
    let last: Prompt | undefined;
    const r = rng(3);
    for (let i = 0; i < 30; i++) {
      const p = nextPrompt(pool, {}, last, r)!;
      if (last) expect(p.verbId).not.toBe(last.verbId);
      last = p;
    }
  });
  it('Auswahl aus 4 verschiedenen Formen mit der richtigen', () => {
    const v = getVerb('grafo')!;
    const p = promptPool([v], ['aorist'])[1]!;
    const o = optionsFor(p, v, rng(2));
    expect(new Set(o.options).size).toBe(4);
    expect(o.options[o.answer]).toBe(p.answer);
  });
  it('Statistik und Tageszähler; schwache Formen zuerst', () => {
    const v = getVerb('grafo')!;
    const [p] = promptPool([v], ['present']);
    let st = emptyLearner();
    st = recordAnswer(st, p!, 'wrong', t0);
    st = recordAnswer(st, p!, 'accent', t0);
    st = recordAnswer(st, p!, 'wrong', t0);
    expect(st.conjugation.stats['grafo|present']).toMatchObject({ n: 3, ok: 1 });
    expect(countToday(st, t0)).toBe(3);
    expect(countToday(st, new Date(t0.getTime() + 86_400_000))).toBe(0);
    expect(weakest(st)[0]).toMatchObject({ verbId: 'grafo', tense: 'present' });
  });
});

describe('Alphabet', () => {
  it('jeder Buchstabe hat eine Art, falsche Freunde sind markiert', () => {
    expect(letterKind('ρ')).toBe('false');
    expect(letterKind('α')).toBe('same');
    expect(letterKind('γγ')).toBe('combo');
    expect(letterKind('αυ')).toBe('variable');
    for (const l of letters) expect(l.short && l.sample, l.id).toBeTruthy();
  });
  it('Memory: richtige Anzahl Paare, jedes Paar genau zweimal', () => {
    const deck = buildDeck(letters, 'case', 6, rng(4));
    expect(deck.length).toBe(12);
    const ids = deck.map((c) => c.letterId);
    for (const id of new Set(ids)) expect(ids.filter((x) => x === id).length).toBe(2);
    const [a] = deck;
    expect(isPair(a!, deck.find((c) => c.letterId === a!.letterId && c.key !== a!.key)!)).toBe(true);
    expect(isPair(a!, a!)).toBe(false);
  });
  it('Memory mit Lauten: kein Laut doppelt (η, ι, υ klingen gleich)', () => {
    const deck = buildDeck(letters, 'sound', 8, rng(7));
    const sounds = deck.filter((c) => c.face === 'sound').map((c) => c.text);
    expect(new Set(sounds).size).toBe(sounds.length);
  });
  it('Memory: beste Runde merken', () => {
    let { state, best } = recordBest(emptyLearner(), 'case|6|all', 14, 60);
    expect(best).toBe(true);
    ({ state, best } = recordBest(state, 'case|6|all', 16, 30));
    expect(best).toBe(false);
    ({ state, best } = recordBest(state, 'case|6|all', 14, 50));
    expect(best).toBe(true);
    expect(state.memory['case|6|all']).toEqual({ moves: 14, seconds: 50 });
  });
});
