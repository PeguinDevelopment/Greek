<script lang="ts">
  // Wortansicht als Bottom-Sheet: Bedeutung, Formen, Beispielsätze, eigene Eselsbrücke, Gedächtnisstand.
  import { getWord, sentencesWith } from '../../content';
  import { itemId } from '../../domain/model';
  import { app } from '../../stores/app.svelte';
  import Icon from './Icon.svelte';
  import Mnemonic from './Mnemonic.svelte';
  import PlayButton from './PlayButton.svelte';

  let {
    wordId,
    onclose,
    onknown,
    unclearToggle,
  }: { wordId: string; onclose: () => void; onknown?: () => void; unclearToggle?: { unclear: boolean; toggle: () => void } } = $props();

  const word = $derived(getWord(wordId));
  const progress = $derived(app.learner.items[itemId('word', wordId)]);
  const examples = $derived(sentencesWith(wordId).slice(0, 3));
  const genderLabel = { m: 'männlich', f: 'weiblich', n: 'sächlich' } as const;
  const article = { m: 'ο', f: 'η', n: 'το' } as const;
  /** Stabilität in Punkten: 1 Tag … 60+ Tage */
  const dots = $derived(progress ? Math.min(5, Math.max(1, Math.ceil(Math.log2(progress.card.stability + 1)))) : 0);
</script>

<div class="backdrop" role="presentation" onclick={onclose}></div>
{#if word}
  <div class="sheet" role="dialog" aria-label="Wort {word.gr}">
    <div class="grabber"></div>
    <div class="word-head">
      <div>
        <div class="word-big" lang="el">
          {#if word.gender}<span class="g g-{word.gender}">{article[word.gender]} {word.gr}</span>{:else}{word.gr}{/if}
        </div>
        <div class="word-de">{word.de}</div>
      </div>
      <PlayButton text={word.gender ? `${article[word.gender]} ${word.gr}` : word.gr} />
    </div>
    <div class="chips">
      {#if word.gender}<span class="chip" style="color:var(--{word.gender})">{genderLabel[word.gender]}</span>{/if}
      {#if word.stems?.once && word.stems.once !== word.stems.ongoing}<span class="chip">einmalig: {word.stems.once}</span>{/if}
      {#if word.family}<span class="chip accent">Familie</span>{/if}
    </div>
    {#if word.note}<p class="small">{word.note}</p>{/if}
    {#if word.forms}
      <table class="mini">
        <tbody>
          {#each Object.entries(word.forms) as [k, v] (k)}
            <tr><td>{k}</td><td lang="el">{v}</td></tr>
          {/each}
        </tbody>
      </table>
    {/if}
    {#if examples.length}
      <ul class="ex-list">
        {#each examples as s (s.id)}
          <li><span class="gr" lang="el">{s.gr}</span><span class="de">{s.de}</span></li>
        {/each}
      </ul>
    {/if}
    <div class="mt"><Mnemonic {wordId} /></div>
    {#if progress}
      <div class="memory">
        <span>Im Gedächtnis</span>
        <span class="dots">{#each [1, 2, 3, 4, 5] as d (d)}<i class={{ on: d <= dots }}></i>{/each}</span>
        <small>nächstes Mal in {Math.max(0, Math.round((new Date(progress.card.due).getTime() - Date.now()) / 86_400_000))} Tagen</small>
      </div>
    {/if}
    <div class="sheet-actions">
      {#if unclearToggle}
        <button class="btn secondary" onclick={() => { unclearToggle.toggle(); onclose(); }}>
          {unclearToggle.unclear ? 'Doch klar' : 'War unklar'}
        </button>
      {/if}
      {#if onknown}
        <button class="btn secondary" onclick={onknown}><Icon name="skip" />Kenn ich schon</button>
      {/if}
      <button class="btn primary" onclick={onclose}>Weiter</button>
    </div>
  </div>
{/if}
