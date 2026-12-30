<script lang="ts">
  // Wortschatz: Stufen mit je drei Lektionen (Fortschritt pro Lektion als Durchgangs-Striche),
  // Themen-Lektionen, alles Fällige bzw. Problemwörter wiederholen, Kurztest zum Überspringen einer Stufe.
  import { getWord, words } from '../../content';
  import { lessonStatus, type VocabLesson } from '../../domain/lessons';
  import { itemId } from '../../domain/model';
  import { stats } from '../../domain/progress';
  import { app } from '../../stores/app.svelte';
  import { router } from '../../stores/router.svelte';
  import Icon from '../components/Icon.svelte';
  import LessonSheet from '../components/LessonSheet.svelte';
  import PassDots from '../components/PassDots.svelte';
  import TopBar from '../components/TopBar.svelte';
  import WordSheet from '../components/WordSheet.svelte';
  import { allDueWords, catalog, problemWords, today } from '../vocab';

  const now = new Date();
  const s = $derived(stats(words, app.learner, app.scheduler, now));
  const due = $derived(allDueWords(app, now).length);
  const problems = $derived(problemWords(app));
  const current = $derived(today(app, 'new', now).lesson?.lesson.id);
  const status = (l: VocabLesson) => lessonStatus(l, app.learner, now);

  let sheet = $state<VocabLesson | null>(null);
  let word = $state<string | null>(null);
</script>

{#snippet lessonRow(l: VocabLesson)}
  {const st = $derived(status(l))}
  <button class={['vlesson', { current: l.id === current, done: st.next === null }]} onclick={() => (sheet = l)}>
    <span class="num">{#if st.next === null}<Icon name="check" />{:else}{l.number ?? '•'}{/if}</span>
    <span class="l-main">
      <b>{l.title}</b>
      <span class="l-words" lang="el">{l.wordIds.slice(0, 5).map((id) => getWord(id)?.gr).join(', ')} …</span>
      <PassDots passes={st.passes} />
    </span>
    <Icon name="chev" cls="chev" />
  </button>
{/snippet}

<div class="app">
  <TopBar title="Wortschatz" sub="die häufigsten Wörter zuerst" />
  <main class="scroll">
    <div class="card stats3">
      <div><b>{s.learnedWords}</b><small>gelernt</small></div>
      <div><b>{s.fundamentWords}</b><small>sitzen fest</small></div>
      <div><b>{s.problemWords.length}</b><small>Problemwörter</small></div>
    </div>

    <h3 class="sec">Wiederholen</h3>
    <div class="card">
      <b>Alles Fällige</b> <small class="muted-t">· {due} {due === 1 ? 'Wort' : 'Wörter'}</small>
      <div class="review-row mt">
        <button class="btn secondary" disabled={!due} onclick={() => router.go('/round/due/solo')}><Icon name="refresh" />solo</button>
        <button class="btn secondary" disabled={!due} onclick={() => router.go('/round/due/sentences')}><Icon name="refresh" />in Sätzen</button>
      </div>
      {#if problems.length}
        <div class="mt"><b>Problemwörter</b> <small class="muted-t">· rutschen oft weg</small></div>
        <div class="word-chips">
          {#each problems as id (id)}<button class="chip" lang="el" onclick={() => (word = id)}>{getWord(id)?.gr}</button>{/each}
        </div>
        <div class="review-row">
          <button class="btn secondary" onclick={() => router.go('/round/problems/solo')}><Icon name="refresh" />solo</button>
          <button class="btn secondary" onclick={() => router.go('/round/problems/sentences')}><Icon name="refresh" />in Sätzen</button>
        </div>
      {/if}
    </div>

    <h3 class="sec">Themen</h3>
    <div class="vlessons">
      {#each catalog.themes as l (l.id)}{@render lessonRow(l)}{/each}
    </div>

    {#each catalog.stages as stage (stage.stage)}
      {const info = $derived(app.stageList.find((x) => x.stage === stage.stage))}
      <div class="stage-head">
        <b>Stufe {stage.stage}</b>
        {#if info}<small class="muted-t">Wörter {info.from}–{info.from + info.total - 1} · {info.learned}/{info.total} gelernt</small>{/if}
      </div>
      <div class="vlessons">
        {#each stage.lessons as l (l.id)}{@render lessonRow(l)}{/each}
      </div>
      {#if info && !info.done && stage.lessons.every((l) => !app.learner.vocab[l.id])}
        <button class="skip" onclick={() => router.go(`/words-test/${stage.stage}`)}><Icon name="skip" />Kann ich schon? Kurztest</button>
      {/if}
    {/each}

    <h3 class="sec">Alle gelernten Wörter</h3>
    <div class="chips">
      {#each words.filter((w) => app.learner.items[itemId('word', w.id)]) as w (w.id)}
        <button class="chip" onclick={() => (word = w.id)} lang="el">{w.gr}</button>
      {:else}
        <p class="small">Noch keine – starte mit Lektion 1 oder „Heute lernen“.</p>
      {/each}
    </div>
  </main>
</div>
{#if sheet}<LessonSheet lesson={sheet} onclose={() => (sheet = null)} />{/if}
{#if word}<WordSheet wordId={word} onclose={() => (word = null)} />{/if}
