<script lang="ts">
  // Kurztest zum Überspringen einer Wortstufe: Wort hören und lesen, Bedeutung wählen.
  // Ab 80 % richtig gelten alle noch offenen Wörter der Stufe als bekannt.
  import { untrack } from 'svelte';
  import { STAGE_SIZE, words } from '../../content';
  import { itemId } from '../../domain/model';
  import { stageWords } from '../../domain/progress';
  import { app } from '../../stores/app.svelte';
  import { router } from '../../stores/router.svelte';
  import Choices from '../components/Choices.svelte';
  import DoneCard from '../components/DoneCard.svelte';
  import Feedback from '../components/Feedback.svelte';
  import PlayButton from '../components/PlayButton.svelte';
  import ProgressBar from '../components/ProgressBar.svelte';
  import TopBar from '../components/TopBar.svelte';
  import { catalog } from '../vocab';

  let { stage }: { stage: number } = $props();
  const PASS = 0.8;

  const shuffle = <T,>(a: T[]) => a.map((x) => [Math.random(), x] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
  // Der Test wird beim Öffnen einmal zusammengestellt und bleibt dann fest.
  const inStage = untrack(() => stageWords(words, stage, STAGE_SIZE));
  const open = inStage.filter((w) => !app.learner.items[itemId('word', w.id)]);
  const sample = shuffle(open).slice(0, 10);
  const questions = sample.map((w) => {
    const others = shuffle(words.filter((o) => o.id !== w.id && o.de !== w.de)).slice(0, 3).map((o) => o.de);
    const options = shuffle([w.de, ...others]);
    return { word: w, options: options.map((label) => ({ label })), answer: options.indexOf(w.de) };
  });

  let index = $state(0);
  let picked = $state<number | null>(null);
  let correct = $state(0);
  let finished = $state(false);
  const q = $derived(questions[index]);
  const passed = $derived(correct / Math.max(1, questions.length) >= PASS);

  function next() {
    if (index + 1 >= questions.length) {
      finished = true;
      if (passed) app.passStage(open.map((w) => w.id), catalog.stages.find((x) => x.stage === stage)?.lessons ?? []);
    } else {
      index++;
      picked = null;
    }
  }
</script>

<div class="app">
  <TopBar title="Kurztest Stufe {stage}" sub="Kann ich das schon?" close fallback="/words" />
  {#if !finished}<ProgressBar value={(index / Math.max(1, questions.length)) * 100} label="{index + 1}/{questions.length}" />{/if}
  <main class="scroll">
    {#if questions.length === 0}
      <DoneCard title="Schon alles gelernt" text="In dieser Stufe gibt es nichts mehr zu testen." />
    {:else if finished}
      <DoneCard title={passed ? 'Bestanden!' : 'Noch nicht ganz'} text={passed ? `${correct} von ${questions.length} richtig. Die Wörter dieser Stufe gelten jetzt als bekannt – sie kommen trotzdem ab und zu in Sätzen vor.` : `${correct} von ${questions.length} richtig. Kein Problem: Lern die Stufe ganz normal, es geht schnell, weil du vieles schon kennst.`}>
        <button class="btn primary big" onclick={() => router.back('/words')}>Zurück</button>
      </DoneCard>
    {:else if q}
      <div class="card sentence-card">
        <PlayButton text={q.word.gr} size="xl" autoplay />
        <div class="read-word" lang="el">{q.word.gr}</div>
        <div class="q">Was bedeutet das?</div>
      </div>
      {#key index}
        <Choices options={q.options} answer={q.answer} bind:picked onpick={(_, ok) => ok && correct++} />
      {/key}
      {#if picked !== null}<Feedback correct={picked === q.answer} text={picked === q.answer ? '' : `**${q.word.gr}** heißt „${q.word.de}“.`} praise={false} />{/if}
    {/if}
  </main>
  {#if !finished && picked !== null}
    <div class="actions"><button class="btn primary big" onclick={next}>Weiter</button></div>
  {/if}
</div>
