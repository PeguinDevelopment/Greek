<script lang="ts">
  import type { Block } from '../../content';
  import { getLesson } from '../../content';
  import { lessonPath, router } from '../../stores/router.svelte';
  import Icon from './Icon.svelte';
  import Koukos from './Koukos.svelte';
  import PlayButton from './PlayButton.svelte';
  import Rich from './Rich.svelte';
  import { plainRich } from '../rich';

  let { blocks }: { blocks: Block[] } = $props();
</script>

<div class="stack">
  {#each blocks as b, i (i)}
    {#if b.type === 'p'}
      <p><Rich text={b.text} /></p>
    {:else if b.type === 'table'}
      <div class="card">
        <table class={['gtable', { 'data-first': b.head[0] !== '' }]}>
          <thead><tr>{#each b.head as h, j (j)}<th>{h}</th>{/each}</tr></thead>
          <tbody>
            {#each b.rows as row, r (r)}
              <tr>{#each row as cell, c (c)}<td lang={c > 0 || b.head[0] !== '' ? 'el' : undefined}><Rich text={cell} /></td>{/each}</tr>
            {/each}
          </tbody>
        </table>
        {#if b.note}<p class="small"><Rich text={b.note} /></p>{/if}
      </div>
    {:else if b.type === 'example'}
      <div class="card row">
        <div class="grow"><p class="gr-sentence sm" lang="el"><Rich text={b.gr} /></p><p class="de-sentence">{b.de}</p></div>
        <PlayButton text={plainRich(b.gr)} size="sm" />
      </div>
    {:else if b.type === 'timeline'}
      <div class="card stack">
        <div><svg class="aspect" viewBox="0 0 120 26"><line class="axis" x1="6" y1="13" x2="114" y2="13" /><circle class="pt" cx="60" cy="13" r="7" /></svg><p lang="el"><Rich text={b.once} /></p></div>
        <div><svg class="aspect" viewBox="0 0 120 26"><line class="axis" x1="6" y1="13" x2="114" y2="13" /><line class="ln" x1="22" y1="13" x2="98" y2="13" /></svg><p lang="el"><Rich text={b.ongoing} /></p></div>
      </div>
    {:else if b.type === 'tip'}
      <div class="tip"><Koukos mood="book" size={36} /><span><Rich text={b.text} /></span></div>
    {:else if b.type === 'link'}
      <button class="ilink" onclick={() => router.go(lessonPath(b.lessonId))}><Icon name="link" />{b.label}{getLesson(b.lessonId) ? ` (${getLesson(b.lessonId)?.title})` : ''}</button>
    {/if}
  {/each}
</div>
