<script lang="ts">
  // Alle Buchstaben auf einen Blick, in der Reihenfolge des Alphabets (danach die Kombinationen), farbig nach Art (KONZEPT.md 4.1). Antippen spielt den Laut und öffnet ein Blatt.
  import { letterKind, lettersInOrder, LETTER_KINDS, type LetterKind } from '../../content';
  import type { Letter } from '../../content/types';
  import { itemId } from '../../domain/model';
  import { speaker } from '../../services/speech';
  import { app } from '../../stores/app.svelte';
  import Icon from './Icon.svelte';
  import PlayButton from './PlayButton.svelte';

  const KIND_COLOR: Record<LetterKind, string> = { same: '#22C55E', math: '#3B82F6', false: '#EF4444', combo: '#A855F7', variable: '#F97316' };
  const kindTitle = (k: LetterKind) => LETTER_KINDS.find((x) => x.id === k)!.title;
  let open = $state<Letter | null>(null);

  function tap(l: Letter) {
    void speaker.speak(l.sample, { rate: app.settings.speechRate });
    open = l;
  }
  const cap = (s: string) => s.charAt(0).toLocaleUpperCase('de') + s.slice(1);
  const learned = (id: string) => !!app.learner.items[itemId('letter', id)];
</script>

<div class="legend-kinds">
  {#each LETTER_KINDS as k (k.id)}<span><i style="background:{KIND_COLOR[k.id]}"></i>{k.title}</span>{/each}
</div>
<div class="abc">
  {#each lettersInOrder as l (l.id)}
    {const kind = $derived(letterKind(l.id))}
    <button class={['lt', `k-${kind}`]} onclick={() => tap(l)} aria-label="{l.upper} {l.id}, {l.short}">
      {#if kind === 'false'}<Icon name="alert" cls="warn" />{/if}
      {#if learned(l.id)}<Icon name="check" cls="done" />{/if}
      <b lang="el">{l.id.length > 1 ? l.id : `${l.upper} ${l.id}`}</b>
      {#if l.name}<span class="lt-name">{cap(l.name)}</span>{/if}
      <small>{l.short}</small>
    </button>
  {/each}
</div>

{#if open}
  {const kind = $derived(letterKind(open.id))}
  <div class="backdrop" role="presentation" onclick={() => (open = null)}></div>
  <div class="sheet" role="dialog" aria-label="Buchstabe {open.id}">
    <div class="grabber"></div>
    <div class="word-head">
      <div>
        <div class="word-big" lang="el">{open.upper} {open.id}</div>
        <div class="word-de">{#if open.name}{cap(open.name)} (<span lang="el">{open.nameGr}</span>){' · '}{/if}{open.short}</div>
      </div>
      <PlayButton text={open.sample} />
    </div>
    <div class="chips"><span class="chip" style="color:{KIND_COLOR[kind]}">{kindTitle(kind)}</span>{#if learned(open.id)}<span class="chip ok"><Icon name="check" />gelernt</span>{/if}</div>
    <p>{open.sound}</p>
    {#if open.warning}<p class="note"><Icon name="alert" />{open.warning}</p>{/if}
    <div class="card row mt">
      <div class="grow"><div class="gr" lang="el" style="font-size:20px">{open.example.gr}</div><small class="muted-t">{open.example.de}</small></div>
      <PlayButton text={open.example.gr} size="sm" />
    </div>
    <div class="sheet-actions mt"><button class="btn primary" onclick={() => (open = null)}>Weiter</button></div>
  </div>
{/if}
