<script lang="ts">
  // Familien-Situation: Dialog anhören, dann die eigene Rolle nachspielen.
  // Der Partner kann jede Zeile selbst einsprechen – die Aufnahmen bleiben auf dem Gerät.
  import type { FamilySituation } from '../../content';
  import type { Recording } from '../../services/recorder';
  import { app } from '../../stores/app.svelte';
  import { router } from '../../stores/router.svelte';
  import Icon from '../components/Icon.svelte';
  import PlayButton from '../components/PlayButton.svelte';
  import RecordButton from '../components/RecordButton.svelte';
  import TopBar from '../components/TopBar.svelte';

  let { lesson }: { lesson: FamilySituation } = $props();
  type Mode = 'listen' | 'play' | 'record';
  let mode = $state<Mode>('listen');
  let shown = $state<Set<number>>(new Set());
  let recs = $state<Record<number, Blob>>({});
  const key = (i: number) => `family:${lesson.id}:${i}`;

  $effect(() => {
    void Promise.all(lesson.lines.map(async (_, i) => [i, await app.recordings.get(key(i)).catch(() => undefined)] as const)).then((pairs) => {
      const out: Record<number, Blob> = {};
      for (const [i, b] of pairs) if (b) out[i] = b;
      recs = out;
    });
  });

  async function save(i: number, r: Recording) {
    await app.recordings.put(key(i), r.blob);
    recs = { ...recs, [i]: r.blob };
  }
  async function remove(i: number) {
    await app.recordings.remove(key(i));
    const { [i]: _, ...rest } = recs;
    recs = rest;
  }
  function reveal(i: number) {
    shown = new Set([...shown, i]);
  }
  function finish() {
    app.completeLesson(lesson.id, 'lesson');
    router.go('/area/family', { replace: true });
  }
</script>

<div class="app">
  <TopBar title={lesson.title} sub="Mit der Familie sprechen" close fallback="/area/family" />
  <main class="scroll">
    <p class="lead">{lesson.intro}</p>
    <div class="seg mb">
      <button class={{ on: mode === 'listen' }} onclick={() => (mode = 'listen')}>Anhören</button>
      <button class={{ on: mode === 'play' }} onclick={() => { mode = 'play'; shown = new Set(); }}>Nachspielen</button>
      <button class={{ on: mode === 'record' }} onclick={() => (mode = 'record')}>Partner nimmt auf</button>
    </div>
    {#if mode === 'record'}
      <p class="note mb"><Icon name="info" />Lass deinen Partner jede Zeile so einsprechen, wie ihr zu Hause redet. Die Aufnahmen bleiben nur auf diesem Gerät und ersetzen die Computerstimme.</p>
    {/if}
    <div class="dialog">
      {#each lesson.lines as l, i (i)}
        <div class="line {l.who}">
          {#if mode !== 'record'}<PlayButton text={l.gr} size="sm" recording={recs[i]} />{/if}
          <div class="msg">
            {#if mode === 'play' && l.who === 'du' && !shown.has(i)}
              <div class="de">{l.de}</div>
              <button class="ilink" style="margin-top:4px" onclick={() => reveal(i)}><Icon name="eye" />Sag es laut – dann aufdecken</button>
            {:else}
              <div class="gr" lang="el">{l.gr}</div>
              <div class="de">{l.de}</div>
            {/if}
            {#if mode === 'record'}
              <div class="row mt">
                <RecordButton size="sm" onrecorded={(r) => save(i, r)} label="Zeile aufnehmen" />
                {#if recs[i]}
                  <PlayButton text="" recording={recs[i]} size="sm" label="Aufnahme anhören" />
                  <button class="btn ghost sm" onclick={() => remove(i)}><Icon name="trash" />Löschen</button>
                {/if}
              </div>
            {:else if recs[i]}
              <small><Icon name="mic" cls="" /> Aufnahme vom Partner</small>
            {/if}
          </div>
        </div>
      {/each}
    </div>
  </main>
  <div class="actions"><button class="btn primary big" onclick={finish}>Erledigt</button></div>
</div>
