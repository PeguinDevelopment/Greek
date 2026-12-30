<script lang="ts">
  // Spielt eine Runde ab: Übung für Übung, mit Rückmeldung. Fehler kommen am Ende der Runde nochmal,
  // bis alles einmal richtig war. Am Ende (oder beim Abbrechen) wird die Runde gewertet (domain/round.ts).
  import { onDestroy, untrack } from 'svelte';
  import { getSentence, getWord } from '../../content';
  import { retryOf, type Exercise } from '../../domain/exercises';
  import { PASSES, type VocabLesson } from '../../domain/lessons';
  import { emptyResult, type RoundResult } from '../../domain/round';
  import { speaker } from '../../services/speech';
  import { app } from '../../stores/app.svelte';
  import { router } from '../../stores/router.svelte';
  import DoneCard from '../components/DoneCard.svelte';
  import ExerciseView from '../components/ExerciseView.svelte';
  import Icon from '../components/Icon.svelte';
  import PassDots from '../components/PassDots.svelte';
  import ProgressBar from '../components/ProgressBar.svelte';
  import Rich from '../components/Rich.svelte';
  import WordSheet from '../components/WordSheet.svelte';
  import type { RoundItem } from '../vocab';

  let {
    title,
    items: initial,
    lesson,
    pass,
    fallback = '/',
  }: { title: string; items: RoundItem[]; lesson?: VocabLesson; pass?: number; fallback?: string } = $props();

  const MAX_STEP_SECONDS = 60;

  let queue = $state<RoundItem[]>(untrack(() => [...initial]));
  let index = $state(0);
  let answered = $state<boolean | null>(null);
  let finished = $state(false);
  let sheet = $state<string | null>(null);
  let result: RoundResult = emptyResult();
  let startedAt = Date.now();
  let saved = false;

  const item = $derived(queue[index]);
  const needsAnswer = $derived(!!item && item.kind !== 'intro' && item.kind !== 'pronounTable');
  /** Fortschritt: erledigte Schritte; Wiederholungen nach Fehlern verlängern die Runde sichtbar */
  const percent = $derived((index / Math.max(1, queue.length)) * 100);
  const sub = $derived(
    lesson && pass ? `${lesson.title === title ? '' : `${lesson.title} · `}Durchgang ${pass} von ${PASSES}` : `noch ${queue.length - index} Schritte`,
  );
  const wobbly = $derived(finished ? Object.entries(result.words).filter(([, t]) => t.wrong > 0).map(([id]) => id) : []);

  // Aufnahmen der Runde vorab laden (offline nutzbar, kein Warten beim Abspielen)
  $effect(() => {
    const texts = untrack(() => queue).flatMap((x) => (x.wordId ? [getWord(x.wordId)?.gr ?? ''] : []));
    untrack(() => speaker.prefetch(texts));
  });

  function onanswer(ok: boolean) {
    if (!item || answered !== null) return;
    answered = ok;
    const seconds = Math.min(MAX_STEP_SECONDS, Math.round((Date.now() - startedAt) / 1000));
    result.answers++;
    result.seconds += seconds;
    if (ok) result.correct++;
    if (item.kind === 'letter') {
      if (!(item.letterId in result.letters)) result.letters[item.letterId] = ok;
    } else if (item.kind === 'grammar') {
      if (!(item.lessonId in result.grammar)) result.grammar[item.lessonId] = ok;
    } else if (item.wordId) {
      const t = (result.words[item.wordId] ??= { attempts: 0, wrong: 0 });
      t.attempts++;
      if (!ok) t.wrong++;
      if (ok && 'sentenceId' in item && !item.retry) result.sentencesOk.push(item.sentenceId);
      if (!ok) queue = [...queue, retryOf(item as Exercise, Math.random)];
    }
  }

  function next() {
    if (index + 1 >= queue.length) {
      finish(true);
      return;
    }
    index++;
    answered = null;
    sheet = null;
    startedAt = Date.now();
  }

  function finish(complete: boolean) {
    if (saved) return;
    saved = true;
    // Kennenlernen allein zählt nicht als Wiederholung
    for (const [id, t] of Object.entries(result.words)) if (t.attempts === 0) delete result.words[id];
    if (complete && lesson) result.lessonPass = lesson.id;
    if (result.answers > 0 || result.lessonPass) app.finishRound(result);
    finished = complete;
  }

  // Auch beim Verlassen über die Zurück-Taste zählt das Bisherige
  onDestroy(() => finish(false));

  function close() {
    // Abbrechen: Bisheriges zählt, der Durchgang aber nicht
    finish(false);
    router.back(fallback);
  }

  const correctWord = $derived(item?.wordId ? getWord(item.wordId) : undefined);
  const mnemonic = $derived(item?.wordId ? app.learner.mnemonics[item.wordId] : undefined);
  const solution = $derived.by(() => {
    if (!item || !correctWord) return '';
    const sent = 'sentenceId' in item ? getSentence(item.sentenceId) : undefined;
    return sent ? `**${sent.gr}** – ${sent.de}` : `**${correctWord.gr}** = ${correctWord.de}`;
  });
</script>

<div class="app">
  <header class="topbar">
    <button class="iconbtn" aria-label="Beenden" onclick={close}><Icon name="close" /></button>
    <div class="tb-text">
      <div class="tb-title">{title}</div>
      {#if !finished}<div class="tb-sub">{sub}</div>{/if}
    </div>
  </header>
  {#if !finished}<ProgressBar value={percent} label="{Math.round(percent)} %" />{/if}

  <main class="scroll">
    {#if finished}
      <DoneCard
        title={lesson && pass ? (pass >= PASSES ? 'Lektion sicher!' : `Durchgang ${pass} geschafft`) : 'Toll gemacht!'}
        text="{result.correct} von {result.answers} Antworten richtig">
        {#if lesson && pass}
          <PassDots passes={pass} />
          {#if pass < PASSES}<p class="small">Durchgang {pass + 1} am besten ab morgen – mit etwas Abstand bleibt mehr hängen.</p>{/if}
        {/if}
        {#if wobbly.length}
          <p class="small">Wackelt noch:</p>
          <div class="chips" style="justify-content:center">
            {#each wobbly as id (id)}<button class="chip" lang="el" onclick={() => (sheet = id)}>{getWord(id)?.gr}</button>{/each}
          </div>
        {/if}
        <button class="btn primary big" onclick={() => router.back(fallback)}>Fertig</button>
      </DoneCard>
    {:else if item}
      {#key index}<ExerciseView {item} {onanswer} />{/key}
      {#if answered !== null}
        <div class="feedback {answered ? 'good' : 'bad'}">
          <b class="fb-title"><Icon name={answered ? 'check' : 'info'} />{answered ? 'Richtig!' : 'Nicht ganz – kommt gleich nochmal'}</b>
          {#if !answered && solution}<p><Rich text={solution} /></p>{/if}
          {#if !answered && mnemonic}<div class="mnemo-show"><Icon name="bulb" /><span>{mnemonic}</span></div>{/if}
          {#if !answered && item.wordId && !mnemonic}
            <button class="ilink" onclick={() => (sheet = item.wordId)}><Icon name="bulb" />Eselsbrücke anlegen</button>
          {/if}
        </div>
      {/if}
    {/if}
  </main>

  {#if !finished && item && (!needsAnswer || answered !== null)}
    <div class="actions"><button class="btn primary big" onclick={next}>Weiter <Icon name="arrow" /></button></div>
  {/if}
</div>

{#if sheet}<WordSheet wordId={sheet} onclose={() => (sheet = null)} />{/if}
