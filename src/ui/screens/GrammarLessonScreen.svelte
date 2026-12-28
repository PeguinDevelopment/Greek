<script lang="ts">
  // Grammatik-Lektion (max. 3 Minuten): Erklärung → Hör-Checks → selbst sprechen.
  import type { GrammarLesson } from '../../content';
  import { itemId } from '../../domain/model';
  import { app } from '../../stores/app.svelte';
  import { router } from '../../stores/router.svelte';
  import DoneCard from '../components/DoneCard.svelte';
  import GrammarBlocks from '../components/GrammarBlocks.svelte';
  import GrammarCheck from '../components/GrammarCheck.svelte';
  import ProgressBar from '../components/ProgressBar.svelte';
  import SpeakPrompt from '../components/SpeakPrompt.svelte';
  import TopBar from '../components/TopBar.svelte';
  import { PASS_RATIO } from '../quiz';

  let { lesson, test = false }: { lesson: GrammarLesson; test?: boolean } = $props();

  type Step = { kind: 'explain' } | { kind: 'check'; i: number } | { kind: 'speak'; i: number };
  const steps: Step[] = $derived([
    ...(test ? [] : [{ kind: 'explain' } as Step]),
    ...lesson.checks.map((_, i) => ({ kind: 'check', i }) as Step),
    ...(test ? [] : lesson.production.map((_, i) => ({ kind: 'speak', i }) as Step)),
  ]);

  let index = $state(0);
  let answered = $state(false);
  let revealed = $state(false);
  let correct = $state(0);
  let done = $state(false);
  const step = $derived(steps[index]);
  const passed = $derived(!test || correct / Math.max(1, lesson.checks.length) >= PASS_RATIO);
  const canGo = $derived(step?.kind === 'check' ? answered : step?.kind === 'speak' ? revealed : true);

  function next() {
    if (index + 1 >= steps.length) {
      done = true;
      if (passed) app.completeLesson(lesson.id, test ? 'test' : 'lesson', [itemId('grammar', lesson.id)]);
      return;
    }
    index++;
    answered = false;
    revealed = false;
  }
</script>

<div class="app">
  <TopBar title={test ? `Kurztest: ${lesson.title}` : lesson.title} sub={lesson.subtitle ?? 'Grammatik'} close fallback="/area/grammar" />
  {#if !done}<ProgressBar value={(index / steps.length) * 100} />{/if}
  <main class="scroll">
    {#if done}
      <DoneCard title={passed ? (test ? 'Bestanden!' : 'Geschafft!') : 'Noch nicht ganz'} text={passed ? 'Die Lektion kommt ab und zu als kurzer Hör-Check wieder.' : `${correct} von ${lesson.checks.length} richtig. Die Lektion dauert nur drei Minuten – probier sie aus.`}>
        <button class="btn primary big" onclick={() => router.go('/area/grammar', { replace: true })}>Zur Übersicht</button>
      </DoneCard>
    {:else if step?.kind === 'explain'}
      <GrammarBlocks blocks={lesson.blocks} />
    {:else if step?.kind === 'check'}
      {#key index}
        <GrammarCheck check={lesson.checks[step.i]!} onanswer={(ok) => { answered = true; if (ok) correct++; }} />
      {/key}
    {:else if step?.kind === 'speak'}
      {const p = $derived(lesson.production[step.i]!)}
      {#key index}<SpeakPrompt de={p.de} gr={p.gr} bind:revealed />{/key}
    {/if}
  </main>
  {#if !done}
    <div class="actions"><button class="btn primary big" disabled={!canGo} onclick={next}>{step?.kind === 'explain' ? 'Verstanden – zum Hör-Check' : 'Weiter'}</button></div>
  {/if}
</div>
