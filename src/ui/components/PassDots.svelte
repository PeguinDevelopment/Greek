<script lang="ts">
  // Fortschritt einer Lektion: ein Strich pro Durchgang (grün = geschafft, umrandet = als Nächstes)
  import { PASSES } from '../../domain/lessons';

  let { passes, label = true }: { passes: number; label?: boolean } = $props();
</script>

<span class="passdots" role="img" aria-label="{passes} von {PASSES} Durchgängen">
  {#each Array.from({ length: PASSES }, (_, i) => i) as i (i)}<i class={{ on: i < passes, next: i === passes }}></i>{/each}
  {#if label}<small>{passes >= PASSES ? 'sicher' : `${passes}/${PASSES}`}</small>{/if}
</span>
