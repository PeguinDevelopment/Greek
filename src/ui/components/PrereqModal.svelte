<script lang="ts">
  // Weicher Hinweis statt Sperre: zeigt fehlende Voraussetzungen mit Sprunglinks.
  import { getLesson } from '../../content';
  import type { LessonMeta, Prerequisite } from '../../domain/model';
  import { lessonPath, router } from '../../stores/router.svelte';
  import { areaInfo } from '../areas';
  import Icon from './Icon.svelte';

  let { lesson, missing, onclose }: { lesson: LessonMeta; missing: Prerequisite[]; onclose: () => void } = $props();

  const items = $derived(
    missing.map((p) => {
      if (p.kind === 'wordStage') {
        return { key: `s${p.stage}`, title: `Wortschatz Stufe ${p.stage}`, area: 'Wortschatz', path: '/words', test: `/words-test/${p.stage}` };
      }
      const l = getLesson(p.id);
      const testable = l?.area === 'alphabet' || l?.area === 'grammar';
      return {
        key: p.id,
        title: l?.title ?? p.id,
        area: l ? areaInfo(l.area).title : '',
        path: lessonPath(p.id),
        test: testable ? lessonPath(p.id, true) : undefined,
      };
    }),
  );
  const firstTest = $derived(items.find((i) => i.test)?.test);

  function jump(path: string) {
    onclose();
    router.go(path);
  }
</script>

<div class="backdrop" role="presentation" onclick={onclose}></div>
<div class="modal" role="dialog" aria-modal="true" aria-labelledby="prereq-title">
  <div class="modal-icon"><Icon name="info" /></div>
  <h2 id="prereq-title">Für „{lesson.title}“ ist es hilfreich, vorher das zu können:</h2>
  <ul class="prereq">
    {#each items as it (it.key)}
      <li>
        <span class="pi"><Icon name="book" /></span>
        <span><b>{it.title}</b><small>{it.area}</small></span>
        <button class="jump" onclick={() => jump(it.path)}>Hin <Icon name="arrow" /></button>
      </li>
    {/each}
  </ul>
  <button class="btn primary big" onclick={() => jump(lessonPath(lesson.id))}>Trotzdem starten</button>
  {#if firstTest}
    <button class="btn secondary big" onclick={() => jump(firstTest)}>Kurztest: Kann ich das schon?</button>
  {/if}
  <button class="btn ghost" onclick={onclose}>Abbrechen</button>
</div>
