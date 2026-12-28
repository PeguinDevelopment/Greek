<script lang="ts">
  import { app } from '../../stores/app.svelte';
  import { koukosSvg, type KoukosMood } from '../koukos';

  let { mood = 'wave', size = 56, force = false }: { mood?: KoukosMood; size?: number; force?: boolean } = $props();
  const svg = $derived(koukosSvg(mood));
</script>

{#if force || app.settings.mascot}
  <span class="koukos" style="width:{size}px;height:{size}px">{@html svg}</span>
{/if}
