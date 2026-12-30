<script lang="ts">
  // Einblendbare griechische Tastatur. „´“ setzt den Akzent auf den Vokal davor.
  let { value = $bindable(''), onenter }: { value: string; onenter?: () => void } = $props();

  const ROWS = [
    ['ε', 'ρ', 'τ', 'υ', 'θ', 'ι', 'ο', 'π'],
    ['α', 'σ', 'δ', 'φ', 'γ', 'η', 'ξ', 'κ', 'λ'],
    ['ζ', 'χ', 'ψ', 'ω', 'β', 'ν', 'μ', 'ς'],
  ];
  const TONOS = '\u0301';

  function accent() {
    const chars = Array.from(value);
    const last = chars.pop();
    if (!last) return;
    const base = last.normalize('NFD').replace(/\u0301/g, '');
    const toggled = last.normalize('NFD').includes(TONOS) ? base : base + TONOS;
    value = [...chars, toggled.normalize('NFC')].join('');
  }
</script>

<div class="kbd" aria-label="Griechische Tastatur">
  {#each ROWS as row, i (i)}
    <div class="kbd-row">{#each row as k (k)}<button type="button" lang="el" onclick={() => (value += k)}>{k}</button>{/each}</div>
  {/each}
  <div class="kbd-row">
    <button type="button" class="wide" onclick={accent} aria-label="Akzent">´</button>
    <button type="button" class="wide" style="max-width:140px" onclick={() => (value += ' ')}>Leerzeichen</button>
    <button type="button" class="wide" onclick={() => (value = Array.from(value).slice(0, -1).join(''))} aria-label="Löschen">⌫</button>
    {#if onenter}<button type="button" class="wide" onclick={onenter}>OK</button>{/if}
  </div>
</div>
