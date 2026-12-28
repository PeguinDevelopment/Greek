<script lang="ts">
  // Antwortmöglichkeiten mit Rückmeldung. Nach der Wahl werden richtig/falsch markiert.
  import type { CheckOption } from '../../content';
  import Rich from './Rich.svelte';

  let {
    options,
    answer,
    picked = $bindable(null),
    onpick,
    greek = false,
  }: { options: CheckOption[]; answer: number; picked?: number | null; onpick?: (i: number, correct: boolean) => void; greek?: boolean } = $props();

  function pick(i: number) {
    if (picked !== null) return;
    picked = i;
    onpick?.(i, i === answer);
  }
</script>

<div class="choices" style={options.length === 3 ? 'grid-template-columns:1fr 1fr 1fr' : ''}>
  {#each options as o, i (i)}
    <button
      class={['choice', { correct: picked !== null && i === answer, wrong: picked === i && i !== answer }]}
      disabled={picked !== null && picked !== i && i !== answer}
      onclick={() => pick(i)}>
      {#if o.visual === 'point'}
        <svg class="aspect" viewBox="0 0 120 26"><line class="axis" x1="6" y1="13" x2="114" y2="13" /><circle class="pt" cx="60" cy="13" r="7" /></svg>
      {:else if o.visual === 'line'}
        <svg class="aspect" viewBox="0 0 120 26"><line class="axis" x1="6" y1="13" x2="114" y2="13" /><line class="ln" x1="22" y1="13" x2="98" y2="13" /></svg>
      {/if}
      <b class={{ pair: greek }} lang={greek ? 'el' : undefined}><Rich text={o.label} /></b>
      {#if o.sub}<small>{o.sub}</small>{/if}
    </button>
  {/each}
</div>
