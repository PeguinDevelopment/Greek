<script lang="ts">
  // Verbseite: Reiter „Zeiten“ (alle Personen) und „Besondere Formen“ (Befehlsform, να-Form, Partizip).
  // Unregelmäßige Formen sind rot unterstrichen. Antippen einer Form spielt sie vor.
  import { getVerb, getWord, GROUPS, PERSONS, TENSES, type Form } from '../../content';
  import { speaker } from '../../services/speech';
  import { app } from '../../stores/app.svelte';
  import DoneCard from '../components/DoneCard.svelte';
  import Icon from '../components/Icon.svelte';
  import PlayButton from '../components/PlayButton.svelte';
  import TopBar from '../components/TopBar.svelte';

  let { id }: { id: string } = $props();
  const verb = $derived(getVerb(id));
  const word = $derived(getWord(id));
  let tab = $state<'tenses' | 'special'>('tenses');

  const MAIN = ['present', 'imperfect', 'aorist', 'futCont', 'futSimple'] as const;
  const info = (t: string) => TENSES.find((x) => x.id === t)!;
  const say = (text: string) => void speaker.speak(text, { rate: app.settings.speechRate });
</script>

{#snippet cell(f: Form | undefined)}
  {#if f?.text}
    <button class={['form-btn', { irr: f.irregular }]} lang="el" onclick={() => say(f.text)}>{f.text}</button>
  {:else}<span class="none">–</span>{/if}
{/snippet}

{#snippet table(forms: Form[])}
  <table class="conj-table"><tbody>
    {#each PERSONS as p, i (p)}<tr><td lang="el">{p}</td><td class="f">{@render cell(forms[i])}</td></tr>{/each}
  </tbody></table>
{/snippet}

<div class="app">
  <TopBar title={word?.gr ?? id} sub={word ? `${word.de} · ${verb ? GROUPS[verb.group].title : ''}` : ''} fallback="/verbs" />
  <main class="scroll">
    {#if !verb || !word}
      <DoneCard title="Verb nicht gefunden" />
    {:else}
      <div class="row between" style="margin-bottom:10px">
        <PlayButton text={word.gr} />
        {#if verb.irregular}<small class="muted-t"><span class="irr-mark">rot unterstrichen</span> = unregelmäßig</small>{:else}<small class="muted-t">ganz regelmäßig</small>{/if}
      </div>
      <div class="tabs">
        <button class={{ on: tab === 'tenses' }} onclick={() => (tab = 'tenses')}>Zeiten</button>
        <button class={{ on: tab === 'special' }} onclick={() => (tab = 'special')}>Besondere Formen</button>
      </div>
      {#if tab === 'tenses'}
        {#each MAIN as t (t)}
          <div class="card conj-card">
            <h4>{info(t).title} <small class="muted-t">{info(t).short}</small></h4>
            {@render table(verb.tenses[t])}
          </div>
        {/each}
      {:else}
        <div class="card conj-card">
          <h4>Befehlsform <small class="muted-t">mach! / macht!</small></h4>
          <table class="conj-table">
            <thead><tr><td></td><td>einmal</td><td>immer wieder</td></tr></thead>
            <tbody>
              {#each ['εσύ', 'εσείς'] as p, i (p)}
                <tr><td lang="el">{p}</td><td class="f">{@render cell(verb.imperative.once[i])}</td><td class="f">{@render cell(verb.imperative.ongoing[i])}</td></tr>
              {/each}
            </tbody>
          </table>
        </div>
        <div class="card conj-card">
          <h4>να-Form <small class="muted-t">dass ich … / um zu …</small></h4>
          {@render table(verb.tenses.subj)}
        </div>
        <div class="card conj-card">
          <h4>Partizip <small class="muted-t">gemacht, geschrieben …</small></h4>
          {#if verb.participle}<p class="f" lang="el" style="margin:0;font-size:17px">{@render cell({ text: verb.participle, irregular: false })}</p>{:else}<p class="small" style="margin:0">Für dieses Verb ist kein Partizip üblich.</p>{/if}
        </div>
      {/if}
      <p class="small"><Icon name="info" /> Tippe auf eine Form, um sie zu hören.</p>
    {/if}
  </main>
</div>
