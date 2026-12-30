<script lang="ts">
  // Bausteine antippen, um ein Wort (Buchstaben) oder einen Satz (Wörter) zu legen.
  // Antippen in der Antwortzeile nimmt den Baustein wieder heraus.
  let {
    tiles,
    letters = false,
    result = null,
    onsubmit,
  }: { tiles: string[]; letters?: boolean; result?: boolean | null; onsubmit: (answer: string[]) => void } = $props();

  let used = $state<number[]>([]);
  const locked = $derived(result !== null);

  function add(i: number) {
    if (locked || used.includes(i)) return;
    used = [...used, i];
  }
  function remove(k: number) {
    if (locked) return;
    used = used.filter((_, j) => j !== k);
  }
</script>

<div class={['tile-answer', { good: result === true, bad: result === false }]} lang="el">
  {#each used as i, k (i)}
    <button class="tile on" onclick={() => remove(k)}>{tiles[i]}</button>
  {:else}
    <span class="tile-ph">Tippe die {letters ? 'Buchstaben' : 'Wörter'} in der richtigen Reihenfolge an</span>
  {/each}
</div>
<div class="tile-pool" lang="el">
  {#each tiles as t, i (i)}
    <button class="tile" disabled={locked || used.includes(i)} onclick={() => add(i)}>{t}</button>
  {/each}
</div>
{#if !locked}
  <button class="btn primary big" style="width:100%" disabled={!used.length} onclick={() => onsubmit(used.map((i) => tiles[i]!))}>Prüfen</button>
{/if}
