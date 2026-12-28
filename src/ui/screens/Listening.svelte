<script lang="ts">
  import { media } from '../../content';
  import { app } from '../../stores/app.svelte';
  import Icon from '../components/Icon.svelte';
  import TabBar from '../components/TabBar.svelte';

  const sorted = $derived([...media].sort((a, b) => a.fromWords - b.fromWords));
  const cls = ['t1', 't2', 't3', 't4'];
</script>

<div class="app">
  <main class="scroll">
    <div class="page-head"><div class="hello-gr">Zuhören</div><div class="hello-de">Echte Sprache von außerhalb der App</div></div>
    <p class="note mb"><Icon name="info" />Die Links öffnen YouTube oder die Podcast-Seite. Fang ruhig früh an – auch wenn du wenig verstehst, gewöhnt sich dein Ohr an Melodie und Tempo.</p>
    <div class="media">
      {#each sorted as m, i (m.id)}
        <a class={['media-item', { later: m.fromWords > app.learnedWords }]} href={m.url} target="_blank" rel="noopener noreferrer">
          <span class="thumb {cls[i % cls.length]}"><Icon name={m.kind === 'podcast' ? 'headphones' : 'play'} /></span>
          <span class="m-main">
            <b>{m.title}</b>
            <small>{m.description}</small>
            <span class="tags">
              {#each m.tags as t (t)}<span class="chip">{t}</span>{/each}
              {#if m.fromWords > app.learnedWords}<span class="chip">ab ca. {m.fromWords} Wörtern</span>{:else}<span class="chip ok">passt jetzt</span>{/if}
            </span>
          </span>
          <Icon name="ext" cls="chev" />
        </a>
      {/each}
    </div>
  </main>
  <TabBar active="listen" />
</div>
