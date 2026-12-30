<script lang="ts">
  // Alle Buchstaben auf einen Blick, in der Reihenfolge des Alphabets (danach die Kombinationen).
  // Farbig sind nur falsche Freunde und Buchstaben, die ganz anders klingen, als man sie lesen würde (KONZEPT.md 4.1). Antippen spielt den Laut und öffnet ein Blatt.
  import { letterHighlight, lettersInOrder } from '../../content';
  import type { Letter } from '../../content/types';
  import { itemId } from '../../domain/model';
  import { speaker } from '../../services/speech';
  import { app } from '../../stores/app.svelte';
  import Icon from './Icon.svelte';
  import PlayButton from './PlayButton.svelte';

  const HL_TEXT = { false: 'falscher Freund', different: 'klingt anders, als man denkt' } as const;
  let open = $state<Letter | null>(null);

  function tap(l: Letter) {
    void speaker.speak(l.sample, { rate: app.settings.speechRate });
    open = l;
  }
  const cap = (s: string) => s.charAt(0).toLocaleUpperCase('de') + s.slice(1);
  const learned = (id: string) => !!app.learner.items[itemId('letter', id)];
</script>

<div class="legend-kinds">
  <span><i class="hl-false"></i>falscher Freund: sieht aus wie ein deutscher Buchstabe, klingt anders</span>
  <span><i class="hl-different"></i>klingt ganz anders, als man es lesen würde</span>
</div>
<div class="abc">
  {#each lettersInOrder as l (l.id)}
    {const hl = $derived(letterHighlight(l.id))}
    <button class={['lt', hl && `hl-${hl}`]} onclick={() => tap(l)} aria-label="{l.upper} {l.id}, {l.short}">
      {#if hl === 'false'}<Icon name="alert" cls="warn" />{/if}
      {#if learned(l.id)}<Icon name="check" cls="done" />{/if}
      <b lang="el">{l.id.length > 1 ? l.id : `${l.upper} ${l.id}`}</b>
      {#if l.name}<span class="lt-name">{cap(l.name)}</span>{/if}
      <small>{l.short}</small>
    </button>
  {/each}
</div>

{#if open}
  {const hl = $derived(letterHighlight(open.id))}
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
    <div class="chips">{#if hl}<span class="chip hl-chip-{hl}">{HL_TEXT[hl]}</span>{/if}{#if learned(open.id)}<span class="chip ok"><Icon name="check" />gelernt</span>{/if}</div>
    <p>{open.sound}</p>
    {#if open.warning}<p class="note"><Icon name="alert" />{open.warning}</p>{/if}
    <div class="card row mt">
      <div class="grow"><div class="gr" lang="el" style="font-size:20px">{open.example.gr}</div><small class="muted-t">{open.example.de}</small></div>
      <PlayButton text={open.example.gr} size="sm" />
    </div>
    <div class="sheet-actions mt"><button class="btn primary" onclick={() => (open = null)}>Weiter</button></div>
  </div>
{/if}
