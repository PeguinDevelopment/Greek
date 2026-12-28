<script lang="ts">
  import { router } from '../../stores/router.svelte';
  import type { IconName } from '../icons';
  import Icon from './Icon.svelte';

  let { active }: { active: 'home' | 'areas' | 'listen' | 'progress' } = $props();
  const tabs: { id: typeof active; icon: IconName; label: string; path: string }[] = [
    { id: 'home', icon: 'home', label: 'Heute', path: '/' },
    { id: 'areas', icon: 'grid', label: 'Bereiche', path: '/areas' },
    { id: 'listen', icon: 'headphones', label: 'Zuhören', path: '/listen' },
    { id: 'progress', icon: 'chart', label: 'Fortschritt', path: '/progress' },
  ];
</script>

<nav class="tabbar">
  {#each tabs as t (t.id)}
    <a class={['tab', { on: t.id === active }]} href="#{t.path}" onclick={(e) => { e.preventDefault(); router.go(t.path, { replace: true }); }}>
      <Icon name={t.icon} /><span>{t.label}</span>
    </a>
  {/each}
</nav>
