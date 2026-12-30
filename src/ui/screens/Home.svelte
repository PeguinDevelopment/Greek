<script lang="ts">
  import { getLesson, lessonsByArea } from '../../content';
  import { app } from '../../stores/app.svelte';
  import { lessonPath, router } from '../../stores/router.svelte';
  import { AREAS, areaInfo, type AreaInfo } from '../areas';
  import AreaIcon from '../components/AreaIcon.svelte';
  import Icon from '../components/Icon.svelte';
  import Koukos from '../components/Koukos.svelte';
  import TabBar from '../components/TabBar.svelte';
  import { today, TODAY_MODES } from '../vocab';
  import { planEmpty, type TodayMode } from '../../domain/today';
  import { PASSES } from '../../domain/lessons';
  import { countToday } from '../../domain/conjugation';

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Καλημέρα!' : hour < 18 ? 'Γεια σου!' : 'Καλησπέρα!';

  let mode = $state<TodayMode>('recommended');
  let choosing = $state(false);
  const plan = $derived(today(app, mode));
  const empty = $derived(planEmpty(plan));
  const reviews = $derived(plan.reviewWordIds.length);
  const grammarDue = $derived(plan.letterIds.length + plan.grammarIds.length);
  const modeInfo = $derived(TODAY_MODES.find((m) => m.id === mode)!);
  const todayPercent = $derived(Math.min(100, Math.round((app.secondsToday / 60 / app.settings.minutesPerDay) * 100)));
  const recommended = $derived(app.recommended().slice(0, 3));
  /** Themen-Lektion „Alle Pronomen“: empfohlen, sobald die Grammatik-Lektion zu den Pronomen erledigt ist */
  const pronounsNext = $derived(app.isLessonDone('g3') && !app.learner.vocab['pronouns']);
  const alphabetFirst = $derived(!app.isLessonDone('a3'));

  function areaStatus(a: AreaInfo): { text: string; done?: boolean } {
    if (a.id === 'words') {
      const current = app.stageList.find((s) => !s.done)?.stage ?? app.stageList.length;
      return { text: `Stufe ${current} · ${app.learnedWords} Wörter` };
    }
    if (a.id === 'listening') return { text: 'Podcasts & Videos' };
    if (a.id === 'verbs') return { text: `${countToday(app.learner, new Date())}/${app.settings.conjugationGoal} heute` };
    const list = lessonsByArea[a.id].filter((l) => !l.optional);
    const done = list.filter((l) => app.isLessonDone(l.id)).length;
    if (done === list.length) return { text: 'abgeschlossen', done: true };
    return { text: `${done} von ${list.length} ${a.id === 'sounds' ? 'Sets' : 'Lektionen'}` };
  }
</script>

<div class="app">
  <main class="scroll">
    <div class="page-head hello row between">
      <div>
        <div class="hello-gr" lang="el">{greeting}</div>
        <div class="hello-de">Schön, dass du da bist{app.daysLearned > 0 ? ` · Tag ${app.daysLearned + (todayPercent > 0 ? 0 : 1)}` : ''}</div>
      </div>
      <Koukos mood="wave" size={60} />
    </div>

    <section class="card hero">
      <div class="hero-top">
        <div>
          <div class="eyebrow">Heute lernen</div>
          <div class="hero-title">{empty ? 'Tagesziel geschafft' : `ca. ${plan.estimatedMinutes} ${plan.estimatedMinutes === 1 ? 'Minute' : 'Minuten'}`}</div>
        </div>
        <div class="ring" style="--p:{todayPercent}"><span>{todayPercent}%</span></div>
      </div>
      {#if empty}
        <p class="small">{mode === 'recommended' ? 'Schön! Für heute ist nichts mehr fällig.' : `„${modeInfo.title}“: gerade nichts dran.`} Du kannst eine Lektion unter Wortschatz frei wiederholen oder etwas anderes wählen.</p>
      {:else}
        <ul class="hero-list">
          {#if plan.lesson}<li><b>{plan.lesson.lesson.title}</b> <em>· Durchgang {plan.lesson.pass} von {PASSES}{plan.lesson.pass === 1 ? ` · ${plan.lesson.lesson.wordIds.length} neue Wörter` : ''}</em></li>{/if}
          {#if reviews > 0}<li><b>{reviews}</b> Wiederholungen <em>· {mode === 'solo' ? 'solo' : mode === 'sentences' ? 'in Sätzen' : 'solo und in Sätzen'}</em></li>{/if}
          {#if grammarDue > 0}<li><b>{grammarDue}</b> Buchstaben & Grammatik <em>· kurz auffrischen</em></li>{/if}
        </ul>
        <button class="btn primary big" onclick={() => router.go(`/round/today/${mode}`)}>Los geht's <Icon name="arrow" /></button>
      {/if}
      <button class="ilink" onclick={() => (choosing = !choosing)}><Icon name="chev" />{mode === 'recommended' ? 'Anders lernen?' : `Gewählt: ${modeInfo.title}`}</button>
      {#if choosing}
        <div class="modes">
          {#each TODAY_MODES as m (m.id)}
            <button class={['mode', { on: m.id === mode }]} onclick={() => { mode = m.id; choosing = false; }}>
              <span><b>{m.title}</b><small class="muted-t">{m.text}</small></span>
              {#if m.id === mode}<Icon name="check" />{/if}
            </button>
          {/each}
        </div>
      {/if}
      {#if alphabetFirst}
        <button class="ilink" onclick={() => router.go('/area/alphabet')}><Icon name="info" />Tipp: Lern zuerst die Buchstaben – dann kannst du alles lesen.</button>
      {/if}
    </section>

    {#if recommended.length || pronounsNext}
      <h2 class="sec">Als Nächstes empfohlen</h2>
      <div class="reco">
        {#if pronounsNext}
          <button class="reco-item" onclick={() => router.go('/round/learn/pronouns')}>
            <AreaIcon area={areaInfo('words')} />
            <span><b>Alle Pronomen</b><small>Wortschatz · Themen-Lektion nach der Grammatik</small></span>
            <Icon name="arrow" cls="chev" />
          </button>
        {/if}
        {#each recommended as r (r.lessonId)}
          {const l = $derived(getLesson(r.lessonId))}
          {#if l}
            <button class="reco-item" onclick={() => router.go(lessonPath(l.id))}>
              <AreaIcon area={areaInfo(r.area)} />
              <span><b>{l.title}</b><small>{areaInfo(r.area).title}{l.subtitle ? ` · ${l.subtitle}` : ''}</small></span>
              <Icon name="arrow" cls="chev" />
            </button>
          {/if}
        {/each}
      </div>
    {/if}

    <h2 class="sec">Bereiche</h2>
    <div class="areas">
      {#each AREAS.filter((a) => a.id !== 'listening') as a (a.id)}
        {const st = $derived(areaStatus(a))}
        <button class="area" onclick={() => router.go(a.path)}>
          <AreaIcon area={a} />
          <b>{a.title}</b>
          <small class={{ done: st.done }}>{#if st.done}<Icon name="check" />{/if}{st.text}</small>
        </button>
      {/each}
    </div>
    {#if app.backupDue()}
      <button class="note mt" style="width:100%;text-align:left" onclick={() => router.go('/progress')}><Icon name="download" /><span>Dein Fortschritt liegt nur auf diesem Gerät. Zeit für ein Backup – tippe hier.</span></button>
    {/if}
    {#if app.storageWarning}<p class="note mt"><Icon name="alert" />{app.storageWarning}</p>{/if}
  </main>
  <TabBar active="home" />
</div>
