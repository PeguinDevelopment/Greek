<script lang="ts">
  // „Heute lernen“: arbeitet den Tagesplan Schritt für Schritt ab.
  // Bewertet wird nur das Übungsziel; angetippte Wörter zählen als unklar, alle anderen Wörter im Satz
  // werden still mitgelernt (siehe domain/session.ts).
  import { untrack } from 'svelte';
  import { speaker } from '../../services/speech';
  import { getLesson, getLetter, getSentence, getWord, type GrammarLesson } from '../../content';
  import type { Grade } from '../../domain/model';
  import type { SessionStep } from '../../domain/planner';
  import { applyStep, retryStep } from '../../domain/session';
  import { app } from '../../stores/app.svelte';
  import { router } from '../../stores/router.svelte';
  import DoneCard from '../components/DoneCard.svelte';
  import GrammarCheck from '../components/GrammarCheck.svelte';
  import GreekSentence from '../components/GreekSentence.svelte';
  import Icon from '../components/Icon.svelte';
  import PlayButton from '../components/PlayButton.svelte';
  import ProgressBar from '../components/ProgressBar.svelte';
  import WordSheet from '../components/WordSheet.svelte';
  import { EXTRA_ROUND, hasUnlearnedWords, todaysPlan } from '../plan';

  const MAX_STEP_SECONDS = 120;

  let { more = false }: { more?: boolean } = $props();

  let queue = $state<SessionStep[]>(untrack(() => todaysPlan(app, new Date(), more ? EXTRA_ROUND : 0).steps));
  let index = $state(0);
  let revealed = $state(false);
  let unclear = $state<string[]>([]);
  let sheet = $state<string | null>(null);
  let grammarOk = $state<boolean | null>(null);
  let startedAt = Date.now();
  let summary = $state({ answers: 0, correct: 0, newWords: 0 });

  const step = $derived(queue[index]);
  const finished = $derived(index >= queue.length);
  // Aufnahmen der Runde vorab laden (offline nutzbar, kein Warten beim Abspielen)
  $effect(() => {
    const texts = queue.flatMap((st) => ('sentenceId' in st ? [getSentence(st.sentenceId)?.gr ?? ''] : []));
    untrack(() => speaker.prefetch(texts));
  });
  const sentence = $derived(step && 'sentenceId' in step ? getSentence(step.sentenceId) : undefined);
  const speak = $derived(!!step && (step.kind === 'review' || step.kind === 'practice') && step.mode === 'speak');
  const remainingMin = $derived(Math.max(1, Math.round(queue.slice(index).length * 0.4)));
  const grammarLesson = $derived(step?.kind === 'grammar' ? (getLesson(step.lessonId) as GrammarLesson | undefined) : undefined);
  const grammarCheck = $derived(grammarLesson?.checks.length ? grammarLesson.checks[Math.floor(Math.random() * grammarLesson.checks.length)] : undefined);

  function advance() {
    index++;
    revealed = false;
    unclear = [];
    sheet = null;
    grammarOk = null;
    startedAt = Date.now();
  }

  function rate(grade: Grade) {
    if (!step) return;
    const seconds = Math.min(MAX_STEP_SECONDS, Math.round((Date.now() - startedAt) / 1000));
    const result = { grade, unclear, seconds };
    app.setLearner(applyStep(app.learner, step, result, app.ctx()));
    const correct = grade !== 'again' && unclear.length === 0;
    summary = { answers: summary.answers + 1, correct: summary.correct + (correct ? 1 : 0), newWords: summary.newWords + (step.kind === 'new' ? 1 : 0) };
    const retry = retryStep(step, result);
    if (retry) queue = [...queue, retry];
    advance();
  }

  /** „Kenn ich schon“: Wort gilt als bekannt, die geplante Übung dazu entfällt */
  function known(wordId: string) {
    app.markWordsKnown([wordId]);
    queue = queue.filter((s, i) => i <= index || !(s.kind === 'practice' && s.focus.length === 1 && s.focus[0] === wordId));
    advance();
  }

  function tap(wordId: string) {
    if (!revealed) return;
    if (!unclear.includes(wordId)) unclear = [...unclear, wordId];
    sheet = wordId;
  }

  function moreRound() {
    queue = todaysPlan(app, new Date(), EXTRA_ROUND).steps;
    index = 0;
    summary = { answers: 0, correct: 0, newWords: 0 };
  }

  // Schritte ohne Inhalt (z. B. nach einer Inhaltsänderung) überspringen
  $effect(() => {
    if (!step) return;
    const missing =
      (('sentenceId' in step) && !sentence) ||
      (step.kind === 'letter' && !getLetter(step.letterId)) ||
      (step.kind === 'grammar' && !grammarCheck);
    if (missing) untrack(advance);
  });

  const newWord = $derived(step?.kind === 'new' ? getWord(step.wordId) : undefined);
  const focusIds = $derived(step?.kind === 'review' || step?.kind === 'practice' ? step.focus : step?.kind === 'new' ? [step.wordId] : []);
</script>

<div class="app">
  <header class="topbar">
    <button class="iconbtn" aria-label="Beenden" onclick={() => router.back('/')}><Icon name="close" /></button>
    <div class="tb-text">
      <div class="tb-title">Heute lernen</div>
      {#if !finished}<div class="tb-sub">Schritt {index + 1} von {queue.length} · noch ca. {remainingMin} min</div>{/if}
    </div>
  </header>
  {#if !finished}<ProgressBar value={(index / Math.max(1, queue.length)) * 100} />{/if}

  <main class="scroll">
    {#if finished}
      {#if queue.length === 0}
        <DoneCard title="Für heute ist alles erledigt" text="Gerade ist nichts fällig. Du kannst freiwillig ein paar neue Wörter lernen oder in die anderen Bereiche schauen.">
          <button class="btn primary big" onclick={() => router.go('/', { replace: true })}>Zur Startseite</button>
          {#if hasUnlearnedWords(app)}<button class="btn secondary big" onclick={moreRound}>Neue Wörter lernen</button>{/if}
        </DoneCard>
      {:else}
        <DoneCard title="Toll gemacht!" text="{summary.newWords} neue Wörter · {summary.correct} von {summary.answers} sicher verstanden">
          <button class="btn primary big" onclick={() => router.go('/', { replace: true })}>Zur Startseite</button>
          {#if hasUnlearnedWords(app)}<button class="btn secondary big" onclick={moreRound}>Noch eine Runde</button>{/if}
        </DoneCard>
      {/if}
    {:else if step && sentence && !speak}
      <!-- Hören → Verstehen -->
      <span class="cardtype"><Icon name="headphones" />Hören → Verstehen{step.kind === 'practice' ? ' · nochmal' : ''}</span>
      <div class="card sentence-card">
        {#key index}<PlayButton text={sentence.gr} size="xl" autoplay vary={step.kind !== 'new'} />{/key}
        <PlayButton text={sentence.gr} slow label="langsam" variant="text" />
        {#if revealed}
          <div class="divider">Aufgedeckt</div>
          <GreekSentence {sentence} newWord={newWord?.id} focus={focusIds} {unclear} ontap={tap} />
          <p class="de-sentence">{sentence.de}</p>
          {#if newWord}
            <div class="newword"><span class="tag-new">NEU</span><b lang="el">{newWord.gr}</b> – {newWord.de}</div>
          {/if}
          <div class="tapnote"><Icon name="info" />Tippe ein Wort an, wenn es unklar war</div>
        {:else}
          <p class="small">Hör erst zu. Verstehst du den Satz? Dann deck auf.</p>
        {/if}
      </div>
      {#if newWord && revealed}
        <button class="ilink block" onclick={() => known(newWord.id)}><Icon name="skip" />Kenn ich schon – überspringen</button>
      {/if}
    {:else if step && sentence && speak}
      <!-- Deutsch → Sprechen -->
      <span class="cardtype"><Icon name="mic" />Deutsch → Sprechen</span>
      <div class="card prompt-card">
        <div class="de-prompt">{sentence.de}</div>
        {#if revealed}
          <GreekSentence {sentence} focus={focusIds} {unclear} ontap={tap} />
          {#key index}<PlayButton text={sentence.gr} autoplay />{/key}
          <div class="tapnote"><Icon name="info" />Tippe ein Wort an, das dir nicht eingefallen ist</div>
        {:else}
          <div class="rec-label">Sag den Satz laut auf Griechisch.</div>
        {/if}
      </div>
    {:else if step?.kind === 'letter'}
      {const l = $derived(getLetter(step.letterId))}
      {#if l}
        <span class="cardtype"><Icon name="book" />Buchstabe auffrischen</span>
        <div class="card letter-card">
          <div class="letter-pair" lang="el"><span class="big-letter">{l.upper}</span><span class="big-letter small">{l.id}</span></div>
          {#if revealed}
            <div class="letter-sound">klingt wie <b>{l.sound}</b></div>
            <div class="example-word" lang="el">{l.example.gr}</div>
            <div class="example-de" style="margin:0">{l.example.de}</div>
            {#key index}<PlayButton text={l.example.gr} autoplay />{/key}
          {:else}
            <div class="q">Wie klingt dieser Buchstabe?</div>
          {/if}
        </div>
      {/if}
    {:else if step?.kind === 'grammar' && grammarCheck}
      <span class="cardtype"><Icon name="table" />Grammatik · {grammarLesson?.title}</span>
      {#key index}<GrammarCheck check={grammarCheck} onanswer={(ok) => (grammarOk = ok)} />{/key}
    {/if}
  </main>

  {#if !finished && step}
    {#if step.kind === 'grammar'}
      <div class="actions"><button class="btn primary big" disabled={grammarOk === null} onclick={() => rate(grammarOk ? 'good' : 'again')}>Weiter</button></div>
    {:else if !revealed}
      <div class="actions"><button class="btn primary big" onclick={() => (revealed = true)}><Icon name="eye" />{speak ? 'Lösung zeigen' : 'Aufdecken'}</button></div>
    {:else if speak || step.kind === 'letter'}
      <div class="actions rate">
        <div class="rate-label">{speak ? 'Wärst du verstanden worden?' : 'Wusstest du es?'}</div>
        <div class="rate-row three">
          <button class="btn rate r1" onclick={() => rate('again')}>Nein</button>
          <button class="btn rate r2" onclick={() => rate('hard')}>Mit Mühe</button>
          <button class="btn rate r3" onclick={() => rate('good')}>Ja</button>
        </div>
      </div>
    {:else}
      <div class="actions rate">
        <div class="rate-label">Wie gut hast du's verstanden?</div>
        <div class="rate-row">
          <button class="btn rate r1" onclick={() => rate('again')}>Gar nicht</button>
          <button class="btn rate r2" onclick={() => rate('hard')}>Mit Mühe</button>
          <button class="btn rate r3" onclick={() => rate('good')}>Gut</button>
          <button class="btn rate r4" onclick={() => rate('easy')}>Leicht</button>
        </div>
      </div>
    {/if}
  {/if}
</div>

{#if sheet}
  <WordSheet
    wordId={sheet}
    onclose={() => (sheet = null)}
    unclearToggle={{ unclear: unclear.includes(sheet), toggle: () => (unclear = unclear.filter((u) => u !== sheet)) }} />
{/if}
