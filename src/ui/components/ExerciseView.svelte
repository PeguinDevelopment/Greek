<script lang="ts">
  // Zeigt eine Übung einer Runde und meldet die Antwort (richtig/falsch) genau einmal.
  // Kennenlern-Karten und die Pronomen-Tabelle brauchen keine Antwort.
  import { getLesson, getLetter, getSentence, getWord, letters, PRONOUN_TABLE, sentencesWith, type GrammarLesson } from '../../content';
  import { tilesCorrect } from '../../domain/exercises';
  import { tokenize } from '../../domain/text';
  import { speaker } from '../../services/speech';
  import { app } from '../../stores/app.svelte';
  import { shuffle } from '../quiz';
  import type { RoundItem } from '../vocab';
  import Choices from './Choices.svelte';
  import GrammarCheck from './GrammarCheck.svelte';
  import Icon from './Icon.svelte';
  import Mnemonic from './Mnemonic.svelte';
  import PlayButton from './PlayButton.svelte';
  import Rich from './Rich.svelte';
  import TileBuilder from './TileBuilder.svelte';
  import WordImage from './WordImage.svelte';

  let { item, onanswer }: { item: RoundItem; onanswer: (correct: boolean) => void } = $props();

  const article = { m: 'ο', f: 'η', n: 'το' } as const;
  const word = $derived(item.wordId ? getWord(item.wordId) : undefined);
  const sentence = $derived('sentenceId' in item ? getSentence(item.sentenceId) : undefined);
  const tokens = $derived(sentence ? tokenize(sentence.gr) : []);
  const withArticle = $derived(word?.gender && word.pos === 'noun' ? `${article[word.gender]} ${word.gr}` : (word?.gr ?? ''));

  let picked = $state<number | null>(null);
  let tileResult = $state<boolean | null>(null);
  let tapped = $state<number | null>(null);

  function answer(ok: boolean) {
    onanswer(ok);
    // Nach der Antwort einmal richtig vorlesen: das Wort bzw. den Satz
    const say = sentence?.gr ?? word?.gr;
    if (say && item.kind !== 'listenDe' && item.kind !== 'listenLetters' && item.kind !== 'listenSentence' && item.kind !== 'listenBuild') {
      void speaker.speak(say, { rate: app.settings.speechRate });
    }
  }

  const LABEL: Record<string, { icon: 'book' | 'headphones' | 'eye' | 'bulb' | 'table'; text: string }> = {
    intro: { icon: 'bulb', text: 'Neues Wort' },
    pronounTable: { icon: 'table', text: 'Alle Pronomen auf einen Blick' },
    pickDe: { icon: 'eye', text: 'Was bedeutet das?' },
    pickImage: { icon: 'eye', text: 'Welches Wort passt?' },
    pickGr: { icon: 'book', text: 'Wie heißt das auf Griechisch?' },
    listenDe: { icon: 'headphones', text: 'Hören → Bedeutung' },
    letters: { icon: 'book', text: 'Bau das Wort' },
    listenLetters: { icon: 'headphones', text: 'Schreib, was du hörst' },
    gap: { icon: 'book', text: 'Welches Wort fehlt?' },
    listenSentence: { icon: 'headphones', text: 'Was hast du gehört?' },
    buildSentence: { icon: 'book', text: 'Bau den Satz' },
    listenBuild: { icon: 'headphones', text: 'Bau den Satz, den du hörst' },
    tapWord: { icon: 'headphones', text: 'Finde das Wort' },
    letter: { icon: 'book', text: 'Buchstabe auffrischen' },
    grammar: { icon: 'table', text: 'Grammatik auffrischen' },
  };
  const label = $derived(LABEL[item.kind]!);

  // Buchstabe auffrischen: Laut wählen (4 verschiedene Laute)
  const letter = $derived(item.kind === 'letter' ? getLetter(item.letterId) : undefined);
  const letterChoice = $derived.by(() => {
    if (!letter) return null;
    const others = shuffle(letters.filter((l) => l.short !== letter.short)).filter((l, i, a) => a.findIndex((x) => x.short === l.short) === i).slice(0, 3);
    const options = shuffle([letter.short, ...others.map((l) => l.short)]);
    return { options: options.map((label) => ({ label })), answer: options.indexOf(letter.short) };
  });
  const grammarCheck = $derived.by(() => {
    if (item.kind !== 'grammar') return undefined;
    const l = getLesson(item.lessonId) as GrammarLesson | undefined;
    return l?.checks.length ? l.checks[Math.floor(Math.random() * l.checks.length)] : undefined;
  });
  const example = $derived(word ? [...sentencesWith(word.id)].sort((a, b) => a.gr.length - b.gr.length)[0] : undefined);
</script>

<span class="cardtype"><Icon name={label.icon} />{label.text}{'retry' in item && item.retry ? ' · nochmal' : ''}</span>

{#if item.kind === 'intro' && word}
  <div class="card ex-card">
    <WordImage wordId={word.id} size={88} />
    <div class="read-word" lang="el">{#if word.gender && word.pos === 'noun'}<span class="g g-{word.gender}">{withArticle}</span>{:else}{word.gr}{/if}</div>
    <PlayButton text={word.gr} autoplay vary />
    <div class="de-prompt">{word.de}</div>
    {#if word.note}<p class="sub">{word.note}</p>{/if}
    {#if example}
      <ul class="ex-list" style="width:100%;margin:0"><li><span class="gr" lang="el">{example.gr}</span><span class="de">{example.de}</span></li></ul>
    {/if}
    <Mnemonic wordId={word.id} />
  </div>
{:else if item.kind === 'pronounTable'}
  <div class="card">
    <table class="gtable ptable">
      <thead><tr>{#each PRONOUN_TABLE.head as h (h)}<th>{h}</th>{/each}</tr></thead>
      <tbody>{#each PRONOUN_TABLE.rows as r (r[0])}<tr>{#each r as c, i (i)}<td lang={i ? 'el' : undefined}>{c}</td>{/each}</tr>{/each}</tbody>
    </table>
    <p class="small"><Rich text={PRONOUN_TABLE.note} /></p>
  </div>
{:else if (item.kind === 'pickDe' || item.kind === 'pickImage' || item.kind === 'pickGr' || item.kind === 'listenDe') && word}
  <div class="card ex-card">
    {#if item.kind === 'pickDe'}
      <WordImage wordId={word.id} size={64} />
      <div class="read-word" lang="el">{word.gr}</div>
    {:else if item.kind === 'pickImage'}
      <WordImage wordId={word.id} size={120} />
    {:else if item.kind === 'pickGr'}
      <div class="de-prompt">{word.de}</div>
    {:else}
      <PlayButton text={word.gr} size="xl" autoplay vary />
      <PlayButton text={word.gr} slow label="langsam" variant="text" />
    {/if}
  </div>
  <Choices options={item.options.map((label) => ({ label }))} answer={item.answer} greek={item.kind === 'pickGr' || item.kind === 'pickImage'} bind:picked onpick={(_, ok) => answer(ok)} />
{:else if (item.kind === 'letters' || item.kind === 'listenLetters') && word}
  <div class="card ex-card">
    {#if item.kind === 'letters'}
      <WordImage wordId={word.id} size={64} />
      <div class="de-prompt">{word.de}</div>
    {:else}
      <PlayButton text={word.gr} size="xl" autoplay />
      <PlayButton text={word.gr} slow label="langsam" variant="text" />
    {/if}
  </div>
  <TileBuilder tiles={item.tiles} letters result={tileResult} onsubmit={(a) => { tileResult = tilesCorrect(item, a); answer(tileResult); }} />
{:else if item.kind === 'gap' && sentence}
  <div class="card ex-card">
    <p class="gap-sentence" lang="el">
      {#each tokens as t, i (i)}{t.pre}{#if i === item.tokenIndex}<span class="blank">{picked !== null ? t.word : ' '}</span>{:else}{t.word}{/if}{t.post}{' '}{/each}
    </p>
    <p class="sub">{sentence.de}</p>
  </div>
  <Choices options={item.options.map((label) => ({ label }))} answer={item.answer} greek bind:picked onpick={(_, ok) => answer(ok)} />
{:else if item.kind === 'listenSentence' && sentence}
  <div class="card ex-card">
    <PlayButton text={sentence.gr} size="xl" autoplay vary />
    <PlayButton text={sentence.gr} slow label="langsam" variant="text" />
    {#if picked !== null}<p class="gap-sentence" lang="el">{sentence.gr}</p>{/if}
  </div>
  <div class="stack">
    <Choices options={item.options.map((label) => ({ label }))} answer={item.answer} bind:picked onpick={(_, ok) => answer(ok)} />
  </div>
{:else if (item.kind === 'buildSentence' || item.kind === 'listenBuild') && sentence}
  <div class="card ex-card">
    {#if item.kind === 'buildSentence'}
      <div class="de-prompt">{sentence.de}</div>
    {:else}
      <PlayButton text={sentence.gr} size="xl" autoplay vary />
      <PlayButton text={sentence.gr} slow label="langsam" variant="text" />
    {/if}
    {#if tileResult !== null}<p class="sub" lang="el">{sentence.gr}{item.kind === 'listenBuild' ? ` · ${sentence.de}` : ''}</p>{/if}
  </div>
  <TileBuilder tiles={item.tiles} result={tileResult} onsubmit={(a) => { tileResult = tilesCorrect(item, a); answer(tileResult); }} />
{:else if item.kind === 'tapWord' && sentence && word}
  <div class="card ex-card">
    <PlayButton text={sentence.gr} autoplay vary />
    <div class="de-prompt">Wo steht „{word.de}“?</div>
    <div class="tap-sentence" lang="el">
      {#each tokens as t, i (i)}
        <button
          class={['tile', { good: tapped !== null && item.targets.includes(i), bad: tapped === i && !item.targets.includes(i) }]}
          disabled={tapped !== null}
          onclick={() => { tapped = i; answer(item.targets.includes(i)); }}>{t.word}</button>
      {/each}
    </div>
    {#if tapped !== null}<p class="sub">{sentence.de}</p>{/if}
  </div>
{:else if item.kind === 'letter' && letter && letterChoice}
  <div class="card ex-card">
    <div class="letter-pair" lang="el"><span class="big-letter">{letter.upper}</span><span class="big-letter small">{letter.id}</span></div>
    <div class="q">Wie klingt das?</div>
  </div>
  <Choices options={letterChoice.options} answer={letterChoice.answer} bind:picked onpick={(_, ok) => { onanswer(ok); void speaker.speak(letter.sample, { rate: app.settings.speechRate }); }} />
{:else if item.kind === 'grammar' && grammarCheck}
  <GrammarCheck check={grammarCheck} onanswer={(ok) => onanswer(ok)} />
{/if}
