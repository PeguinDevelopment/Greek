<script lang="ts">
  // Konjugations-Training: Person · Verb · Zeit → Form eintippen (mit griechischer Tastatur) oder aus 4 wählen.
  // Akzentfehler = „fast richtig“. Falsche Formen kommen nach ein paar Abfragen wieder. Tagesziel mit Zähler.
  import { untrack } from 'svelte';
  import { getVerb, getWord, PERSONS, TENSES, verbs, type Tense } from '../../content';
  import { checkAnswer, countToday, nextPrompt, optionsFor, promptPool, tenseActive, verbActive, weakest, type Prompt, type Verdict } from '../../domain/conjugation';
  import { speaker } from '../../services/speech';
  import { app } from '../../stores/app.svelte';
  import { router } from '../../stores/router.svelte';
  import Choices from '../components/Choices.svelte';
  import DoneCard from '../components/DoneCard.svelte';
  import GreekKeyboard from '../components/GreekKeyboard.svelte';
  import Icon from '../components/Icon.svelte';
  import TopBar from '../components/TopBar.svelte';

  let { weak = false }: { weak?: boolean } = $props();
  const RETRY_AFTER = 3;

  // Abfragen beim Öffnen einmal festlegen
  const pool: Prompt[] = untrack(() => {
    if (weak) {
      const w = weakest(app.learner);
      return w.flatMap((s) => {
        const v = getVerb(s.verbId);
        return v ? promptPool([v], [s.tense]) : [];
      });
    }
    const tenses: Tense[] = TENSES.filter((t) => tenseActive(app.learner, t.id)).map((t) => t.id);
    return promptPool(verbs.filter((v) => verbActive(app.learner, v.id)), tenses);
  });

  let mode = $state<'type' | 'choice'>('type');
  let keyboard = $state(false);
  let input = $state('');
  let verdict = $state<Verdict | null>(null);
  let picked = $state<number | null>(null);
  let retries: { p: Prompt; due: number }[] = [];
  let asked = $state(0);
  let session = $state({ right: 0, total: 0 });
  let goalShown = false;
  let goalReached = $state(false);

  function pick(last?: Prompt): Prompt | undefined {
    const ready = retries.findIndex((r) => r.due <= asked);
    if (ready >= 0) return retries.splice(ready, 1)[0]!.p;
    return nextPrompt(pool, app.learner.conjugation.stats, last, Math.random);
  }
  let prompt = $state<Prompt | undefined>(untrack(() => pick()));
  const verb = $derived(prompt ? getVerb(prompt.verbId) : undefined);
  const lemma = $derived(prompt ? getWord(prompt.verbId) : undefined);
  const tense = $derived(prompt ? TENSES.find((t) => t.id === prompt!.tense) : undefined);
  const choice = $derived(prompt && verb ? optionsFor(prompt, verb, Math.random) : undefined);
  const today = $derived(countToday(app.learner, new Date()));
  const goal = $derived(app.settings.conjugationGoal);
  const who = $derived(prompt ? (prompt.tense === 'imperative' ? (prompt.person === 1 ? 'εσύ (Befehl)' : 'εσείς (Befehl)') : PERSONS[prompt.person]) : '');

  function judge(v: Verdict) {
    if (!prompt || verdict) return;
    verdict = v;
    app.recordConjugation(prompt, v);
    session = { right: session.right + (v === 'wrong' ? 0 : 1), total: session.total + 1 };
    if (v === 'wrong') retries.push({ p: prompt, due: asked + RETRY_AFTER });
    void speaker.speak(prompt.answer, { rate: app.settings.speechRate });
    if (!goalShown && countToday(app.learner, new Date()) >= goal) {
      goalShown = true;
      goalReached = true;
    }
  }
  const check = () => input.trim() && judge(checkAnswer(input, prompt!.answer));

  function next() {
    asked++;
    const last = prompt;
    prompt = pick(last);
    input = '';
    verdict = null;
    picked = null;
    goalReached = false;
  }
</script>

<div class="app">
  <TopBar title={weak ? 'Schwache Formen' : 'Konjugieren'} sub="heute {today}/{goal} · diese Runde {session.right}/{session.total} richtig" close fallback="/verbs" />
  <div class="goal" style="padding:0 18px;margin-bottom:10px"><div class="bar"><div style="width:{Math.min(100, (today / goal) * 100)}%"></div></div></div>
  <main class="scroll">
    {#if !prompt || !verb || !lemma}
      <DoneCard title="Nichts zu üben" text="Wähle unter Verben mindestens ein Verb und eine Zeit aus.">
        <button class="btn primary big" onclick={() => router.back('/verbs')}>Zur Auswahl</button>
      </DoneCard>
    {:else}
      {#if goalReached}<p class="note"><Icon name="check" />Tagesziel geschafft – {goal} Formen! Du kannst gern weitermachen.</p>{/if}
      <div class="card conj-prompt">
        <div class="who" lang="el">{who}</div>
        <div class="verb" lang="el">{lemma.gr}</div>
        <div class="small">{lemma.de}</div>
        <span class="tense">{tense?.title}</span>
      </div>
      <div class="tabs">
        <button class={{ on: mode === 'type' }} onclick={() => (mode = 'type')}>Eintippen</button>
        <button class={{ on: mode === 'choice' }} onclick={() => (mode = 'choice')}>Auswählen</button>
      </div>
      {#if mode === 'type'}
        <form onsubmit={(e) => { e.preventDefault(); if (verdict) next(); else check(); }}>
          <input class={['conj-input', verdict === 'right' ? 'good' : verdict === 'accent' ? 'almost' : verdict === 'wrong' ? 'bad' : '']} lang="el" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Form eintippen" bind:value={input} readonly={!!verdict} />
        </form>
        <button class="ilink" onclick={() => (keyboard = !keyboard)}><Icon name="keyboard" />{keyboard ? 'Tastatur ausblenden' : 'Griechische Tastatur'}</button>
        {#if keyboard && !verdict}<GreekKeyboard bind:value={input} onenter={check} />{/if}
      {:else if choice}
        {#key prompt}
          <Choices options={choice.options.map((label) => ({ label }))} answer={choice.answer} bind:picked onpick={(_, ok) => judge(ok ? 'right' : 'wrong')} />
        {/key}
      {/if}
      {#if verdict}
        <div class={['feedback', verdict === 'right' ? 'good' : verdict === 'accent' ? 'almost' : 'bad']}>
          <b class="fb-title"><Icon name={verdict === 'wrong' ? 'info' : 'check'} />{verdict === 'right' ? 'Richtig!' : verdict === 'accent' ? 'Fast richtig – achte auf den Akzent' : 'Nicht ganz – kommt gleich nochmal'}</b>
          {#if verdict !== 'right'}<p lang="el" style="font-size:18px;margin:4px 0 0"><span class={{ 'irr-form': prompt.irregular }}>{prompt.answer}</span>{#if prompt.irregular}<small class="muted-t" lang="de"> · unregelmäßig</small>{/if}</p>{/if}
        </div>
      {/if}
    {/if}
  </main>
  {#if prompt && verb}
    <div class="actions">
      {#if verdict}<button class="btn primary big" onclick={next}>Weiter <Icon name="arrow" /></button>
      {:else if mode === 'type'}<button class="btn primary big" disabled={!input.trim()} onclick={check}>Prüfen</button>{/if}
    </div>
  {/if}
</div>
