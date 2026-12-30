<script lang="ts">
  // Übersicht für Alphabet, Grammatik, Laute, Nachsprechen und Familie.
  import { familyTasks, lessonsByArea, words } from '../../content';
  import { itemId } from '../../domain/model';
  import { app } from '../../stores/app.svelte';
  import { areaInfo } from '../areas';
  import { router } from '../../stores/router.svelte';
  import AlphabetGrid from '../components/AlphabetGrid.svelte';
  import Icon from '../components/Icon.svelte';
  import LessonList from '../components/LessonList.svelte';
  import PlayButton from '../components/PlayButton.svelte';
  import TopBar from '../components/TopBar.svelte';

  let { area }: { area: keyof typeof lessonsByArea } = $props();
  const info = $derived(areaInfo(area));
  const lessons = $derived(lessonsByArea[area]);
  const states = $derived(app.lessonStates(area));
  const done = $derived(lessons.filter((l) => !l.optional && app.isLessonDone(l.id)).length);
  const total = $derived(lessons.filter((l) => !l.optional).length);
  const optTotal = $derived(lessons.filter((l) => l.optional).length);
  const optDone = $derived(lessons.filter((l) => l.optional && app.isLessonDone(l.id)).length);

  const familyWords = words.filter((w) => w.family);
  const familyLearned = $derived(familyWords.filter((w) => app.learner.items[itemId('word', w.id)]).length);
  const tasks = $derived(familyTasks.filter((t) => t.fromWords <= app.learnedWords));
</script>

<div class="app">
  <TopBar title={info.title} sub="{done} von {total} erledigt{optTotal ? ` · ${optDone} von ${optTotal} Vertiefungen` : ''}" />
  <main class="scroll">
    <p class="sec-note" style="margin:0 2px 12px">{info.description}</p>
    <LessonList {lessons} {states} />

    {#if area === 'alphabet'}
      <h3 class="sec">Alle Buchstaben</h3>
      <AlphabetGrid />
      <button class="vlesson mt" onclick={() => router.go('/match')}>
        <span class="num"><Icon name="link" /></span>
        <span class="l-main"><b>Buchstaben zuordnen</b><small class="muted-t">Buchstabe, Laut und Name: was gehört zusammen?</small></span>
        <Icon name="chev" cls="chev" />
      </button>
    {/if}

    {#if area === 'family'}
      <h3 class="sec">Familien-Wörter</h3>
      <div class="card">
        <p>{familyLearned} von {familyWords.length} gelernt. Du lernst sie in den Familien-Lektionen unter Wortschatz → Themen.</p>
        <div class="chips mt">
          {#each familyWords as w (w.id)}<span class={['chip', { ok: !!app.learner.items[itemId('word', w.id)] }]} lang="el">{w.gr}</span>{/each}
        </div>
      </div>
      <h3 class="sec">Kleine Aufgaben für zu Hause</h3>
      <div class="stack">
        {#each tasks as t (t.gr)}
          <div class="card task row">
            <div class="grow"><p>{t.de}</p><div class="gr" lang="el">{t.gr}</div></div>
            <PlayButton text={t.gr} size="sm" />
          </div>
        {/each}
      </div>
    {/if}
  </main>
</div>
