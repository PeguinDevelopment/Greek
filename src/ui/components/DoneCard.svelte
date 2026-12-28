<script lang="ts">
  import type { Snippet } from 'svelte';
  import Koukos from './Koukos.svelte';

  let { title, text = '', children }: { title: string; text?: string; children?: Snippet } = $props();
</script>

<div class="card center" style="padding:28px 18px">
  <Koukos mood="happy" size={88} />
  <div class="hero-title">{title}</div>
  {#if text}<p class="muted-t">{text}</p>{/if}
  {@render children?.()}
</div>
