<script lang="ts">
  // Alphabet-Lektion: Buchstaben kennenlernen → Wörter lesen → Hör-Lese-Check.
  // Als Kurztest nur der Check; bestanden = Lektion erledigt.
  import { alphabetLessons, getLetter, type AlphabetLesson, type ReadWord } from '../../content';
  import { itemId } from '../../domain/model';
  import { app } from '../../stores/app.svelte';
  import { router } from '../../stores/router.svelte';
  import Choices from '../components/Choices.svelte';
  import DoneCard from '../components/DoneCard.svelte';
  import Feedback from '../components/Feedback.svelte';
  import Icon from '../components/Icon.svelte';
  import Koukos from '../components/Koukos.svelte';
  import PlayButton from '../components/PlayButton.svelte';
  import ProgressBar from '../components/ProgressBar.svelte';
  import Rich from '../components/Rich.svelte';
  import TopBar from '../components/TopBar.svelte';
  import { choice, PASS_RATIO, shuffle } from '../quiz';

  let { lesson, test = false }: { lesson: AlphabetLesson; test?: boolean } = $props();

  type Step = { kind: 'intro' } | { kind: 'letter'; id: string } | { kind: 'read'; word: ReadWord } | { kind: 'info' } | { kind: 'check'; word: ReadWord; options: ReadWord[]; answer: number };

  const pool: ReadWord[] = alphabetLessons.flatMap((l) => l.read);
  function checks(n: number): Step[] {
    const own = [...lesson.read, ...lesson.letters.map((id) => getLetter(id)).filter((l) => !!l).map((l) => ({ gr: l.example.gr, de: l.example.de, syllables: '' }))];
    return shuffle(own).slice(0, n).map((word) => {
      const c = choice(word, pool, 3, (a, b) => a.gr === b.gr);
      return { kind: 'check', word, options: c.options, answer: c.answer };
    });
  }
  // Die Lektion ist pro Aufruf fest (LessonScreen erzeugt bei Wechsel einen neuen Bildschirm)
  const steps: Step[] = $derived(test
    ? checks(8)
    : [
        { kind: 'intro' },
        ...lesson.letters.map((id) => ({ kind: 'letter', id }) as Step),
        ...lesson.read.map((word) => ({ kind: 'read', word }) as Step),
        ...(lesson.info ? [{ kind: 'info' } as Step] : []),
        ...checks(4),
      ]);

  let index = $state(0);
  let revealed = $state(false);
  let picked = $state<number | null>(null);
  let correct = $state(0);
  let done = $state(false);
  const step = $derived(steps[index]);
  const totalChecks = $derived(steps.filter((s) => s.kind === 'check').length);
  const passed = $derived(!test || correct / Math.max(1, totalChecks) >= PASS_RATIO);
  const canGo = $derived(step?.kind === 'check' ? picked !== null : step?.kind === 'read' ? revealed : true);

  function next() {
    if (index + 1 >= steps.length) {
      done = true;
      if (passed) app.completeLesson(lesson.id, test ? 'test' : 'lesson', lesson.letters.map((id) => itemId('letter', id)));
      return;
    }
    index++;
    revealed = false;
    picked = null;
  }

  const syllableParts = (s: string) => s.split('-').map((p) => ({ text: p.toLowerCase(), stressed: p !== p.toLowerCase() }));
</script>

<div class="app">
  <TopBar title={test ? `Kurztest: ${lesson.title}` : lesson.title} sub={test ? 'Kann ich das schon?' : 'Alphabet & Aussprache'} close fallback="/area/alphabet" />
  {#if !done}<ProgressBar value={(index / steps.length) * 100} />{/if}
  <main class="scroll">
    {#if done}
      <DoneCard title={passed ? (test ? 'Bestanden!' : 'Geschafft!') : 'Noch nicht ganz'} text={passed ? (lesson.letters.length ? 'Die Buchstaben kommen ab jetzt ab und zu zur Auffrischung.' : 'Weiter so!') : `${correct} von ${totalChecks} richtig. Mach am besten die Lektion – sie dauert nur ein paar Minuten.`}>
        <button class="btn primary big" onclick={() => router.go('/area/alphabet', { replace: true })}>Zur Übersicht</button>
      </DoneCard>
    {:else if step?.kind === 'intro'}
      <div class="card">
        <div class="koukos-bubble"><Koukos mood="book" size={56} /><p class="lead" style="margin:0"><Rich text={lesson.intro} /></p></div>
      </div>
      {#if lesson.letters.length}
        <div class="ff-grid">
          {#each lesson.letters as id (id)}<div class="ff"><b lang="el" style="color:var(--text)">{getLetter(id)?.upper}</b><span lang="el">{id}</span></div>{/each}
        </div>
      {/if}
    {:else if step?.kind === 'letter'}
      {const l = $derived(getLetter(step.id))}
      {#if l}
        <div class="card letter-card">
          <div class="letter-pair" lang="el"><span class="big-letter">{l.upper}</span><span class="big-letter small">{l.id}</span></div>
          {#if l.name}<small>{l.name}</small>{/if}
          <div class="letter-sound">klingt wie <b>{l.sound}</b></div>
          {#if l.warning}<span class="warn-chip"><Icon name="alert" />{l.warning}</span>{/if}
        </div>
        <div class="card center">
          <div class="eyebrow">Beispiel</div>
          <div class="example-word" lang="el">{l.example.gr}</div>
          <div class="example-de" style="margin:0">{l.example.de}</div>
          <PlayButton text={l.example.gr} autoplay />
        </div>
      {/if}
    {:else if step?.kind === 'read'}
      <div class="card read-card">
        <div class="eyebrow">Lies laut vor</div>
        <div class="read-word" lang="el">{step.word.gr}</div>
        {#if revealed}
          <div class="syll">{#each syllableParts(step.word.syllables) as p, i (i)}{i > 0 ? '·' : ''}{#if p.stressed}<b>{p.text}</b>{:else}{p.text}{/if}{/each}</div>
          <div class="example-de" style="margin:0">{step.word.de}</div>
          <PlayButton text={step.word.gr} autoplay />
        {:else}
          <button class="btn secondary mt" onclick={() => (revealed = true)}><Icon name="eye" />Auflösen und anhören</button>
        {/if}
      </div>
    {:else if step?.kind === 'info' && lesson.info}
      <div class="card info-card">
        <div class="eyebrow"><Icon name="bulb" />{lesson.info.title}</div>
        <p><Rich text={lesson.info.text} /></p>
        {#if lesson.info.chips}<div class="i-row">{#each lesson.info.chips as c (c)}<span lang="el">{c}</span>{/each}</div>{/if}
      </div>
    {:else if step?.kind === 'check'}
      <div class="card sentence-card">
        <div class="eyebrow">Hör-Check</div>
        <PlayButton text={step.word.gr} size="xl" autoplay />
        <div class="q">Welches Wort hörst du?</div>
      </div>
      {#key index}
        <Choices greek options={step.options.map((o) => ({ label: o.gr }))} answer={step.answer} bind:picked onpick={(_, ok) => ok && correct++} />
      {/key}
      {#if picked !== null}<Feedback correct={picked === step.answer} text="**{step.word.gr}** – {step.word.de}" />{/if}
    {/if}
  </main>
  {#if !done}
    <div class="actions"><button class="btn primary big" disabled={!canGo} onclick={next}>{index === 0 && step?.kind === 'intro' ? "Los geht's" : 'Weiter'}</button></div>
  {/if}
</div>
