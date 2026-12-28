<script lang="ts">
  // Selbst sprechen: Deutsch lesen, laut auf Griechisch sagen, dann auflösen und vergleichen.
  import Icon from './Icon.svelte';
  import PlayButton from './PlayButton.svelte';
  import type { Snippet } from 'svelte';

  let { de, gr, revealed = $bindable(false), children }: { de: string; gr: string; revealed?: boolean; children?: Snippet } = $props();
</script>

<div class="card prompt-card">
  <span class="cardtype"><Icon name="mic" />Selbst sprechen</span>
  <div class="de-prompt">{de}</div>
  {#if revealed}
    <p class="gr-sentence" lang="el">{gr}</p>
    <PlayButton text={gr} autoplay />
    {@render children?.()}
  {:else}
    <div class="rec-label">Sag es laut auf Griechisch – dann vergleich mit der Lösung.</div>
    <button class="btn secondary" onclick={() => (revealed = true)}><Icon name="eye" />Lösung zeigen</button>
  {/if}
</div>
