<script lang="ts">
  // Bild zu einem Wort (OpenMoji). Ohne Bild wird nichts angezeigt.
  import { imageOf } from '../../content';

  let { wordId, size = 96 }: { wordId: string; size?: number } = $props();
  const src = $derived(imageOf(wordId));
</script>

{#if src}<img class="word-img" {src} alt="" style="--img:{size}px" />{/if}
