<script lang="ts">
  // Ein Hör-Check: Satz anhören, auf die Form achten, auswählen.
  import type { Check } from '../../content';
  import Choices from './Choices.svelte';
  import Feedback from './Feedback.svelte';
  import PlayButton from './PlayButton.svelte';

  let { check, onanswer }: { check: Check; onanswer: (correct: boolean) => void } = $props();
  let picked = $state<number | null>(null);
</script>

<div class="card sentence-card">
  <div class="eyebrow">Hör-Check</div>
  <PlayButton text={check.audio} size="xl" vary autoplay />
  {#if picked !== null && check.show !== false}<p class="gr-sentence sm" lang="el">{check.audio}</p>{/if}
  <div class="q">{check.question}</div>
</div>
<Choices options={check.options} answer={check.answer} bind:picked onpick={(_, ok) => onanswer(ok)} />
{#if picked !== null}<Feedback correct={picked === check.answer} text={check.explain} />{/if}
