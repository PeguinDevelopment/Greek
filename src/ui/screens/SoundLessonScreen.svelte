<script lang="ts">
  // Laute unterscheiden: Paare und Zuordnungen hören (wechselnde Stimmen), Verschmelzungen und Norden zum Kennenlernen.
  import type { SoundItem, SoundSet } from '../../content';
  import { app } from '../../stores/app.svelte';
  import { router } from '../../stores/router.svelte';
  import Choices from '../components/Choices.svelte';
  import DoneCard from '../components/DoneCard.svelte';
  import Feedback from '../components/Feedback.svelte';
  import Icon from '../components/Icon.svelte';
  import PlayButton from '../components/PlayButton.svelte';
  import ProgressBar from '../components/ProgressBar.svelte';
  import TopBar from '../components/TopBar.svelte';
  import { shuffle } from '../quiz';

  let { lesson }: { lesson: SoundSet } = $props();

  /** Paare: zufällig eines der beiden Wörter abspielen */
  const items = $derived(shuffle(lesson.items).map((it) => ({ it, pickB: Math.random() < 0.5 })));
  let index = $state(0);
  let picked = $state<number | null>(null);
  let correct = $state(0);
  let done = $state(false);
  const cur = $derived(items[index]);
  const scored = $derived(items.filter((x) => x.it.kind === 'pair' || x.it.kind === 'identify').length);
  const canGo = $derived(cur && (cur.it.kind === 'pair' || cur.it.kind === 'identify') ? picked !== null : true);

  function audioOf(x: { it: SoundItem; pickB: boolean }): string {
    switch (x.it.kind) {
      case 'pair': return x.pickB ? x.it.b.gr : x.it.a.gr;
      case 'identify': return x.it.gr;
      case 'spoken': return x.it.written;
      case 'north': return x.it.standard;
    }
  }

  function next() {
    if (index + 1 >= items.length) {
      done = true;
      app.completeLesson(lesson.id, 'lesson');
      return;
    }
    index++;
    picked = null;
  }
</script>

<div class="app">
  <TopBar title={lesson.title} sub="Laute unterscheiden" close fallback="/area/sounds" />
  {#if !done}<ProgressBar value={(index / items.length) * 100} label="{index + 1}/{items.length}" />{/if}
  <main class="scroll">
    {#if done}
      <DoneCard title="Gut gehört!" text={scored ? `${correct} von ${scored} richtig. Wiederhole das Set ruhig öfter – das Ohr lernt mit jeder Runde.` : 'Du kennst jetzt die typischen Unterschiede.'}>
        <button class="btn primary big" onclick={() => router.go('/area/sounds', { replace: true })}>Zur Übersicht</button>
      </DoneCard>
    {:else if cur}
      {#if index === 0}<p class="lead">{lesson.intro}</p>{/if}
      {#key index}
        {#if cur.it.kind === 'pair'}
          {const it = $derived(cur.it)}
          <div class="card sentence-card">
            <PlayButton text={audioOf(cur)} size="xl" vary autoplay />
            <div class="voice"><Icon name="users" />wechselnde Stimmen</div>
            <div class="q">Welches Wort hörst du?</div>
          </div>
          <Choices greek options={[{ label: it.a.gr, sub: it.a.de }, { label: it.b.gr, sub: it.b.de }]} answer={cur.pickB ? 1 : 0} bind:picked onpick={(_, ok) => ok && correct++} />
          {#if picked !== null}<Feedback correct={picked === (cur.pickB ? 1 : 0)} text="Gehört: **{audioOf(cur)}**" />{/if}
        {:else if cur.it.kind === 'identify'}
          {const it = $derived(cur.it)}
          <div class="card sentence-card">
            <PlayButton text={it.gr} size="xl" vary autoplay />
            <div class="q">Was hörst du?</div>
          </div>
          <Choices greek options={it.options.map((o) => ({ label: o }))} answer={it.answer} bind:picked onpick={(_, ok) => ok && correct++} />
          {#if picked !== null}<Feedback correct={picked === it.answer} text="**{it.gr}** – {it.de}" />{/if}
        {:else if cur.it.kind === 'spoken'}
          {const it = $derived(cur.it)}
          <div class="card sentence-card">
            <div class="eyebrow">Geschrieben</div>
            <p class="gr-sentence lg" lang="el">{it.written}</p>
            <p class="de-sentence">{it.de}</p>
            <div class="divider">Gesprochen</div>
            <p class="pair">„{it.spoken}“</p>
            <div class="row">
              <PlayButton text={it.written} slow label="Langsam" />
              <PlayButton text={it.written} label="Normal" />
            </div>
            <small>links langsam, rechts normales Tempo</small>
          </div>
        {:else if cur.it.kind === 'north'}
          {const it = $derived(cur.it)}
          <div class="card stack">
            <div class="row between"><div><small>Standard</small><p class="pair" lang="el">{it.standard}</p></div><PlayButton text={it.standard} size="sm" /></div>
            <div><small>Im Norden etwa</small><p class="pair" lang="el">{it.north}</p></div>
            <p class="de-sentence">{it.de}</p>
            <div class="tip"><Icon name="info" /><span>{it.explain}</span></div>
            <p class="small">Echte Aufnahmen aus dem Norden kannst du unter „Mit der Familie sprechen“ selbst aufnehmen lassen.</p>
          </div>
        {/if}
      {/key}
    {/if}
  </main>
  {#if !done}
    <div class="actions"><button class="btn primary big" disabled={!canGo} onclick={next}>Weiter</button></div>
  {/if}
</div>
