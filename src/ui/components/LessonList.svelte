<script lang="ts">
  // Übersicht eines Bereichs: Lektionen untereinander, mit Stand (erledigt, empfohlen, Voraussetzung fehlt).
  // Vertiefungen stehen am Ende in einem eigenen Abschnitt.
  import type { LessonMeta } from '../../domain/model';
  import type { LessonState } from '../../domain/prerequisites';
  import { lessonPath, router } from '../../stores/router.svelte';
  import Icon from './Icon.svelte';
  import PrereqModal from './PrereqModal.svelte';

  let { lessons, states }: { lessons: readonly LessonMeta[]; states: Map<string, LessonState> } = $props();

  const main = $derived(lessons.filter((l) => !l.optional));
  const optional = $derived(lessons.filter((l) => l.optional));
  let modal = $state<LessonMeta | null>(null);

  /** Fehlt nur die vorige Lektion desselben Bereichs, ist das die normale Reihenfolge – kein Warnhinweis. */
  const ids = $derived(new Set(lessons.map((l) => l.id)));
  const isSoft = (st: LessonState | undefined) => !!st && st.missing.every((p) => p.kind === 'lesson' && ids.has(p.id));

  function open(l: LessonMeta) {
    const st = states.get(l.id);
    if (st?.status === 'missing') modal = l;
    else router.go(lessonPath(l.id));
  }
</script>

{#snippet item(l: LessonMeta, n: number)}
  {const st = $derived(states.get(l.id))}
  <button
    class={['lesson', { done: st?.status === 'done', current: st?.status === 'recommended', missing: st?.status === 'missing', soft: isSoft(st), opt: l.optional }]}
    onclick={() => open(l)}>
    <span class="dot">
      {#if st?.status === 'done'}<Icon name="check" />{:else if l.optional}{''}{:else}{n}{/if}
    </span>
    <span class="l-main">
      <b>{l.title}</b>
      {#if l.subtitle}<small lang="el">{l.subtitle}</small>{/if}
      {#if st?.status === 'recommended'}<span class="badge rec"><Icon name="arrow" />{l.recommendAtWords ? 'Empfohlen – deine Wörter brauchen das jetzt' : 'Empfohlen'}</span>{/if}
      {#if st?.status === 'missing' && !isSoft(st)}<span class="badge miss"><Icon name="alert" />Voraussetzung fehlt</span>{/if}
    </span>
  </button>
{/snippet}

<div class="lessons">
  {#each main as l, i (l.id)}{@render item(l, i + 1)}{/each}
</div>
{#if optional.length}
  <h3 class="sec">Vertiefungen <span class="opt">optional</span></h3>
  <p class="sec-note">Feinheiten für später – du wirst auch ohne sie gut verstanden.</p>
  <div class="lessons">
    {#each optional as l, i (l.id)}{@render item(l, i + 1)}{/each}
  </div>
{/if}

{#if modal}
  <PrereqModal lesson={modal} missing={states.get(modal.id)?.missing ?? []} onclose={() => (modal = null)} />
{/if}
