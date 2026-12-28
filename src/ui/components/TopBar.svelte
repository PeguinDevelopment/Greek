<script lang="ts">
  import type { Snippet } from 'svelte';
  import { router } from '../../stores/router.svelte';
  import Icon from './Icon.svelte';

  let {
    title,
    sub = '',
    close = false,
    fallback = '/',
    onback,
    right,
  }: { title: string; sub?: string; close?: boolean; fallback?: string; onback?: () => void; right?: Snippet } = $props();
</script>

<header class="topbar">
  <button class="iconbtn" aria-label={close ? 'Schließen' : 'Zurück'} onclick={() => (onback ? onback() : router.back(fallback))}>
    <Icon name={close ? 'close' : 'back'} />
  </button>
  <div class="tb-text">
    <div class="tb-title">{title}</div>
    {#if sub}<div class="tb-sub">{sub}</div>{/if}
  </div>
  {@render right?.()}
</header>
