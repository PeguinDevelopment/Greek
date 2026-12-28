<script lang="ts">
  import { words } from '../../content';
  import { itemId } from '../../domain/model';
  import { stats } from '../../domain/progress';
  import { app } from '../../stores/app.svelte';
  import { router } from '../../stores/router.svelte';
  import Icon from '../components/Icon.svelte';
  import TopBar from '../components/TopBar.svelte';
  import WordSheet from '../components/WordSheet.svelte';

  const s = $derived(stats(words, app.learner, app.scheduler, new Date()));
  const current = $derived(app.stageList.find((st) => !st.done)?.stage);
  const problems = $derived(words.filter((w) => {
    const p = app.learner.items[itemId('word', w.id)];
    return p && app.scheduler.isProblem(p.card);
  }));
  let open = $state<string | null>(null);
</script>

<div class="app">
  <TopBar title="Wortschatz" sub="die häufigsten Wörter zuerst" />
  <main class="scroll">
    <div class="card stats3">
      <div><b>{s.learnedWords}</b><small>gelernt</small></div>
      <div><b>{s.fundamentWords}</b><small>sitzen fest</small></div>
      <div><b>{s.problemWords.length}</b><small>Problemwörter</small></div>
    </div>

    <h3 class="sec">Stufen</h3>
    <div class="lessons">
      {#each app.stageList as st (st.stage)}
        <div class={['lesson', { done: st.done, current: st.stage === current }]}>
          <span class="dot">{#if st.done}<Icon name="check" />{:else}{st.stage}{/if}</span>
          <span class="l-main">
            <b>Stufe {st.stage}</b>
            <small>Wörter {st.from}–{st.from + st.total - 1} · <span lang="el">{st.examples.join(', ')}</span> …</small>
            <span class={['stage', { done: st.done }]}><span class="bar"><div style="width:{(st.learned / st.total) * 100}%"></div></span></span>
            <small>{st.learned} von {st.total} gelernt</small>
            {#if !st.done}
              <button class="skip" onclick={() => router.go(`/words-test/${st.stage}`)}><Icon name="skip" />Kann ich schon? Kurztest</button>
            {/if}
          </span>
        </div>
      {/each}
    </div>

    {#if problems.length}
      <h3 class="sec">Problemwörter</h3>
      <p class="sec-note">Diese Wörter rutschen oft weg. Ein Blick auf die Beispielsätze hilft.</p>
      <div class="chips">
        {#each problems as w (w.id)}<button class="chip" onclick={() => (open = w.id)} lang="el">{w.gr}</button>{/each}
      </div>
    {/if}

    <h3 class="sec">Alle gelernten Wörter</h3>
    <div class="chips">
      {#each words.filter((w) => app.learner.items[itemId('word', w.id)]) as w (w.id)}
        <button class="chip" onclick={() => (open = w.id)} lang="el">{w.gr}</button>
      {:else}
        <p class="small">Noch keine – starte mit „Heute lernen“.</p>
      {/each}
    </div>
  </main>
</div>
{#if open}<WordSheet wordId={open} onclose={() => (open = null)} />{/if}
