<script lang="ts">
  import { router } from '../../stores/router.svelte';
  import { AREAS } from '../areas';
  import AreaIcon from '../components/AreaIcon.svelte';
  import Icon from '../components/Icon.svelte';
  import TabBar from '../components/TabBar.svelte';
</script>

<div class="app">
  <main class="scroll">
    <div class="page-head"><div class="hello-gr">Bereiche</div><div class="hello-de">Jeder Bereich steht für sich – du entscheidest, was du heute machst.</div></div>
    <div class="area-list">
      {#each AREAS as a (a.id)}
        <button class="area-row" onclick={() => router.go(a.path)}>
          <AreaIcon area={a} />
          <span><b>{a.title}</b><small>{a.description}</small></span>
          <Icon name="chev" cls="chev" />
        </button>
      {/each}
    </div>
  </main>
  <TabBar active="areas" />
</div>
