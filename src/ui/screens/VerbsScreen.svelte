<script lang="ts">
  // Verben konjugieren (KONZEPT.md 5.1): Training mit Tagesziel, Auswahl der Zeiten und Verben, Verbliste mit Suche.
  import { getWord, GROUPS, TENSES, verbs } from '../../content';
  import { CONJUGATION_GOALS } from '../../data/appState';
  import { countToday, tenseActive, verbActive, weakest } from '../../domain/conjugation';
  import { itemId } from '../../domain/model';
  import { fold } from '../../domain/text';
  import { app } from '../../stores/app.svelte';
  import { router } from '../../stores/router.svelte';
  import Icon from '../components/Icon.svelte';
  import TopBar from '../components/TopBar.svelte';

  let query = $state('');
  let showSetup = $state(false);

  const list = verbs
    .map((v) => ({ v, w: getWord(v.id) }))
    .filter((x) => x.w)
    .sort((a, b) => a.w!.rank - b.w!.rank);
  const today = $derived(countToday(app.learner, new Date()));
  const goal = $derived(app.settings.conjugationGoal);
  const activeVerbs = $derived(list.filter((x) => verbActive(app.learner, x.v.id)).length);
  const activeTenses = $derived(TENSES.filter((t) => tenseActive(app.learner, t.id)));
  const weak = $derived(weakest(app.learner));
  const filtered = $derived.by(() => {
    const q = fold(query.trim().toLocaleLowerCase('el'));
    if (!q) return list;
    return list.filter((x) => fold(x.w!.gr).includes(q) || x.w!.de.toLowerCase().includes(query.trim().toLowerCase()));
  });
  const ready = $derived(activeVerbs > 0 && activeTenses.length > 0);

  function toggleVerb(id: string, e: Event) {
    e.stopPropagation();
    app.setConjugationChoice('verbs', { [id]: !verbActive(app.learner, id) });
  }
  function quick(mode: 'learned' | 'all' | 'none') {
    const patch: Record<string, boolean> = {};
    for (const { v } of list) patch[v.id] = mode === 'all' ? true : mode === 'none' ? false : !!app.learner.items[itemId('word', v.id)];
    app.setConjugationChoice('verbs', patch);
  }
</script>

<div class="app">
  <TopBar title="Verben konjugieren" sub="{verbs.length} Verben · Unregelmäßiges in Rot" />
  <main class="scroll">
    <section class="card">
      <div class="row between"><b>Heute</b><small class="muted-t">{today} von {goal} Formen</small></div>
      <div class="goal mt"><div class="bar"><div style="width:{Math.min(100, (today / goal) * 100)}%"></div></div>{#if today >= goal}<Icon name="check" />{/if}</div>
      <p class="small">{activeVerbs} Verben · {activeTenses.length ? activeTenses.map((t) => t.title).join(', ') : 'noch keine Zeit gewählt'}</p>
      {#if !ready}
        <p class="small"><Icon name="info" /> {activeTenses.length ? 'Hake unten mindestens ein Verb an.' : 'Die Zeiten werden nach den Grammatik-Lektionen automatisch angehakt – oder du wählst sie selbst unter „Auswahl“.'}</p>
      {/if}
      <button class="btn primary big" disabled={!ready} onclick={() => router.go('/conjugate')}><Icon name="play" />Training starten</button>
      {#if weak.length}
        <button class="btn secondary mt" style="width:100%" onclick={() => router.go('/conjugate?weak=1')}><Icon name="refresh" />Schwache Formen üben ({weak.length})</button>
      {/if}
      <button class="ilink" onclick={() => (showSetup = !showSetup)}><Icon name="chev" />Auswahl: Zeiten, Verben, Tagesziel</button>
      {#if showSetup}
        <div class="opt-group mt"><b>Zeiten</b>
          <div class="pills">
            {#each TENSES as t (t.id)}
              {const on = $derived(tenseActive(app.learner, t.id))}
              <button class={{ on }} onclick={() => app.setConjugationChoice('tenses', { [t.id]: !on })}>{#if on}<Icon name="check" />{/if}{t.title}</button>
            {/each}
          </div>
        </div>
        <div class="opt-group"><b>Verben</b>
          <div class="pills">
            <button onclick={() => quick('learned')}>nur gelernte</button>
            <button onclick={() => quick('all')}>alle</button>
            <button onclick={() => quick('none')}>keine</button>
          </div>
        </div>
        <div class="opt-group"><b>Tagesziel</b>
          <div class="pills">{#each CONJUGATION_GOALS as g (g)}<button class={{ on: goal === g }} onclick={() => app.setSettings({ conjugationGoal: g })}>{g} Formen</button>{/each}</div>
        </div>
      {/if}
    </section>

    {#if weak.length}
      <h3 class="sec">Statistik · wackelt noch</h3>
      <div class="card">
        <table class="conj-table"><tbody>
          {#each weak as s (s.verbId + s.tense)}
            <tr><td lang="el">{getWord(s.verbId)?.gr}</td><td>{TENSES.find((t) => t.id === s.tense)?.title}</td><td>{Math.round(s.ratio * 100)} % von {s.n}</td></tr>
          {/each}
        </tbody></table>
      </div>
    {/if}

    <h3 class="sec">Alle Verben</h3>
    <label class="search"><Icon name="search" /><input type="search" placeholder="Suchen: γράφω oder schreiben" bind:value={query} /></label>
    <div class="verb-list">
      {#each filtered as { v, w } (v.id)}
        {const on = $derived(verbActive(app.learner, v.id))}
        <div class="verb-row" role="button" tabindex="0" onclick={() => router.go(`/verb/${v.id}`)} onkeydown={(e) => e.key === 'Enter' && router.go(`/verb/${v.id}`)}>
          <button class={['check', { on }]} aria-label={on ? 'aus dem Training nehmen' : 'ins Training nehmen'} onclick={(e) => toggleVerb(v.id, e)}>{#if on}<Icon name="check" />{/if}</button>
          <span class="grow"><b lang="el">{w!.gr}{#if v.irregular}<span class="irr-mark" title="mit unregelmäßigen Formen"> !</span>{/if}</b><small class="muted-t">{w!.de}</small></span>
          <span class="chip">{GROUPS[v.group].title}</span>
          <Icon name="chev" cls="chev" />
        </div>
      {:else}
        <p class="small">Kein Verb gefunden.</p>
      {/each}
    </div>
  </main>
</div>
