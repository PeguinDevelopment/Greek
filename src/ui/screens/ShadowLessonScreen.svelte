<script lang="ts">
  // Nachsprechen: hören, mitsprechen, eigene Melodie mit der Vorlage vergleichen.
  import { getSentence, type ShadowLesson } from '../../content';
  import { normalizeContour, pitchTrack, targetContour } from '../../domain/pitch';
  import type { Recording } from '../../services/recorder';
  import { app } from '../../stores/app.svelte';
  import { router } from '../../stores/router.svelte';
  import DoneCard from '../components/DoneCard.svelte';
  import Icon from '../components/Icon.svelte';
  import PitchChart from '../components/PitchChart.svelte';
  import PlayButton from '../components/PlayButton.svelte';
  import ProgressBar from '../components/ProgressBar.svelte';
  import RecordButton from '../components/RecordButton.svelte';
  import TopBar from '../components/TopBar.svelte';

  let { lesson }: { lesson: ShadowLesson } = $props();
  const list = $derived(lesson.sentenceIds.map((id) => getSentence(id)).filter((s) => !!s));

  let index = $state(0);
  let done = $state(false);
  let mine = $state<{ contour: (number | null)[]; blob: Blob } | null>(null);
  const s = $derived(list[index]);
  const target = $derived(s ? targetContour(s.gr, s.intonation ?? 'statement') : []);

  function recorded(r: Recording) {
    mine = { contour: normalizeContour(pitchTrack(r.samples, r.sampleRate, { frame: 640, hop: 160 })), blob: r.blob };
  }

  function next() {
    mine = null;
    if (index + 1 >= list.length) {
      done = true;
      app.completeLesson(lesson.id, 'lesson');
    } else index++;
  }
</script>

<div class="app">
  <TopBar title={lesson.title} sub="Nachsprechen" close fallback="/area/shadowing" />
  {#if !done}<ProgressBar value={(index / list.length) * 100} label="{index + 1}/{list.length}" />{/if}
  <main class="scroll">
    {#if done}
      <DoneCard title="Schön gesprochen!" text="Nachsprechen wirkt am besten in kleinen Portionen – gern jeden Tag ein paar Sätze.">
        <button class="btn primary big" onclick={() => router.go('/area/shadowing', { replace: true })}>Zur Übersicht</button>
      </DoneCard>
    {:else if s}
      {#if index === 0}<p class="lead">{lesson.intro}</p>{/if}
      <div class="card sentence-card">
        <p class="gr-sentence" lang="el">{s.gr}</p>
        <p class="de-sentence">{s.de}</p>
        <div class="row">
          <PlayButton text={s.gr} slow label="langsam" variant="text" />
          <PlayButton text={s.gr} label="normal" variant="text" />
        </div>
      </div>
      <div class="card">
        <div class="legend"><span class="lg-o">Vorlage</span>{#if mine}<span class="lg-y">Du</span>{/if}</div>
        <PitchChart text={s.gr} {target} you={mine?.contour ?? []} />
        <p class="small">Die Vorlage zeigt die Melodie vereinfacht: betonte Silben sind fett, {s.intonation === 'question' ? 'bei der Frage geht die Stimme am Ende hoch' : 'am Satzende geht die Stimme runter'}.</p>
      </div>
      <div class="tip"><Icon name="bulb" /><span>Erst anhören, dann gleichzeitig mitsprechen, zuletzt allein. Es geht um die Melodie, nicht um perfekte Laute.</span></div>
    {/if}
  </main>
  {#if !done && s}
    <div class="actions shadow">
      {#if mine}<PlayButton text="" recording={mine.blob} label="Meine Aufnahme anhören" />{/if}
      {#key index}<RecordButton onrecorded={recorded} />{/key}
      <button class="btn round alt" aria-label="Weiter" onclick={next}><Icon name="arrow" /></button>
    </div>
  {/if}
</div>
