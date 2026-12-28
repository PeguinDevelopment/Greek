<script lang="ts">
  import { getLesson, lessonsByArea } from '../../content';
  import { app } from '../../stores/app.svelte';
  import { lessonPath, router } from '../../stores/router.svelte';
  import { AREAS, areaInfo, type AreaInfo } from '../areas';
  import AreaIcon from '../components/AreaIcon.svelte';
  import Icon from '../components/Icon.svelte';
  import Koukos from '../components/Koukos.svelte';
  import TabBar from '../components/TabBar.svelte';
  import { hasUnlearnedWords, todaysPlan } from '../plan';

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Καλημέρα!' : hour < 18 ? 'Γεια σου!' : 'Καλησπέρα!';

  const plan = $derived(todaysPlan(app));
  const reviews = $derived(plan.reviewWordIds.length);
  const grammarDue = $derived(plan.steps.filter((s) => s.kind === 'grammar' || s.kind === 'letter').length);
  const todayPercent = $derived(Math.min(100, Math.round((app.secondsToday / 60 / app.settings.minutesPerDay) * 100)));
  const recommended = $derived(app.recommended().slice(0, 3));
  const alphabetFirst = $derived(!app.isLessonDone('a3'));

  function areaStatus(a: AreaInfo): { text: string; done?: boolean } {
    if (a.id === 'words') {
      const current = app.stageList.find((s) => !s.done)?.stage ?? app.stageList.length;
      return { text: `Stufe ${current} · ${app.learnedWords} Wörter` };
    }
    if (a.id === 'listening') return { text: 'Podcasts & Videos' };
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
          <div class="hero-title">{plan.steps.length === 0 ? 'Tagesziel geschafft' : `ca. ${plan.estimatedMinutes} ${plan.estimatedMinutes === 1 ? 'Minute' : 'Minuten'}`}</div>
        </div>
        <div class="ring" style="--p:{todayPercent}"><span>{todayPercent}%</span></div>
      </div>
      {#if plan.steps.length === 0}
        {#if hasUnlearnedWords(app)}
          <p class="small">Schön! Für heute ist nichts mehr fällig. Wenn du Lust hast, kannst du freiwillig weiterlernen.</p>
          <button class="btn secondary big mt" onclick={() => router.go('/session?more=1')}>Noch ein paar neue Wörter <Icon name="arrow" /></button>
        {:else}
          <p class="small">Du hast alle Wörter dieser Version gelernt. Wiederholungen kommen von selbst wieder – schau gern in die anderen Bereiche.</p>
        {/if}
      {:else}
        <ul class="hero-list">
          <li><b>{plan.newWordIds.length}</b> neue Wörter <em>· in neuen Sätzen</em></li>
          {#if reviews > 0}<li><b>{reviews}</b> Wiederholungen {#if plan.coveredByNew > 0}<em>· davon {plan.coveredByNew} in den neuen Sätzen</em>{/if}</li>{/if}
          {#if grammarDue > 0}<li><b>{grammarDue}</b> Buchstaben & Grammatik <em>· kurz auffrischen</em></li>{/if}
        </ul>
        <button class="btn primary big" onclick={() => router.go('/session')}>Los geht's <Icon name="arrow" /></button>
      {/if}
      {#if alphabetFirst}
        <button class="ilink" onclick={() => router.go('/area/alphabet')}><Icon name="info" />Tipp: Lern zuerst die Buchstaben – dann kannst du alles lesen.</button>
      {/if}
    </section>

    {#if recommended.length}
      <h2 class="sec">Als Nächstes empfohlen</h2>
      <div class="reco">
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
