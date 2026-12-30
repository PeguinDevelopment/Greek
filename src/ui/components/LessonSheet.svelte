<script lang="ts">
  // Blatt zu einer Wortschatz-Lektion: Weiterlernen (nächster Durchgang, ohne Auswahl) oder Wiederholen, dazu die Wörter.
  import { getWord } from '../../content';
  import { lessonStatus, PASSES, type VocabLesson } from '../../domain/lessons';
  import { app } from '../../stores/app.svelte';
  import { router } from '../../stores/router.svelte';
  import Icon from './Icon.svelte';
  import PassDots from './PassDots.svelte';
  import WordSheet from './WordSheet.svelte';

  let { lesson, onclose }: { lesson: VocabLesson; onclose: () => void } = $props();

  const PASS_TEXT = ['', 'Erkennen', 'Hören & erste Sätze', 'Selbst bilden', 'Ohne Hilfe, in Sätzen'];
  const st = $derived(lessonStatus(lesson, app.learner, new Date()));
  let word = $state<string | null>(null);

  function go(path: string) {
    onclose();
    router.go(path);
  }
</script>

<div class="backdrop" role="presentation" onclick={onclose}></div>
<div class="sheet" role="dialog" aria-label={lesson.title}>
  <div class="grabber"></div>
  <div class="row between">
    <h2 class="sheet-title">{lesson.title}</h2>
    <PassDots passes={st.passes} />
  </div>
  <p class="small">{lesson.wordIds.length} Wörter · {st.learned} gelernt</p>

  <div class="sheet-list">
    {#if st.next !== null}
      <button class="btn primary" onclick={() => go(`/round/learn/${lesson.id}`)}>
        <Icon name="play" />{st.passes === 0 ? 'Lernen' : 'Weiterlernen'}
        <small>Durchgang {st.next}/{PASSES} · {PASS_TEXT[st.next]}</small>
      </button>
      {#if st.restToday}<p class="small"><Icon name="info" /> Heute schon gelernt – der nächste Durchgang wirkt am besten ab morgen. Du kannst aber gern weitermachen.</p>{/if}
    {:else}
      <p class="small"><Icon name="check" /> Alle {PASSES} Durchgänge geschafft. Die Wörter kommen jetzt von selbst zur Wiederholung.</p>
    {/if}
    {#if st.passes > 0}
      <div class="review-row">
        <button class="btn secondary" onclick={() => go(`/round/review/${lesson.id}/solo`)}><Icon name="refresh" />Wiederholen · solo</button>
        <button class="btn secondary" onclick={() => go(`/round/review/${lesson.id}/sentences`)}><Icon name="refresh" />Wiederholen · in Sätzen</button>
      </div>
    {/if}
  </div>

  <h3 class="sec">Wörter</h3>
  <div class="word-chips">
    {#each lesson.wordIds as id (id)}
      {const w = $derived(getWord(id))}
      {#if w}<button class="chip" lang="el" onclick={() => (word = id)}>{w.gr}<small>&nbsp;· {w.de}</small></button>{/if}
    {/each}
  </div>
</div>
{#if word}<WordSheet wordId={word} onclose={() => (word = null)} />{/if}
