<script lang="ts">
  // Satzmelodie: Vorlage (stilisiert, eine Stufe pro Silbe) und eigene Aufnahme übereinander.
  import { syllables } from '../../domain/pitch';

  let { text, target, you = [] }: { text: string; target: number[]; you?: (number | null)[] } = $props();

  const W = 340;
  const H = 120;
  const PAD = 14;
  const sylls = $derived(syllables(text));
  const x = (i: number, n: number) => PAD + (n <= 1 ? (W - 2 * PAD) / 2 : (i * (W - 2 * PAD)) / (n - 1));
  const y = (v: number) => PAD + (1 - v) * (H - 2 * PAD - 18);
  const targetPath = $derived(target.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i, target.length).toFixed(1)} ${y(v).toFixed(1)}`).join(' '));
  /** eigene Kurve: stimmhafte Abschnitte einzeln zeichnen, Lücken bei Stille */
  const youPath = $derived.by(() => {
    // vorn und hinten Stille abschneiden, damit die Kurve zur Vorlage passt
    const first = you.findIndex((v) => v !== null);
    const last = you.length - 1 - [...you].reverse().findIndex((v) => v !== null);
    if (first < 0) return '';
    const part = you.slice(first, last + 1);
    let d = '';
    let pen = false;
    part.forEach((v, i) => {
      if (v === null) {
        pen = false;
        return;
      }
      d += `${pen ? 'L' : 'M'}${x(i, part.length).toFixed(1)} ${y(v).toFixed(1)} `;
      pen = true;
    });
    return d;
  });
</script>

<svg class="pitch" viewBox="0 0 {W} {H}" role="img" aria-label="Satzmelodie">
  <line class="axis" x1={PAD} y1={H - 22} x2={W - PAD} y2={H - 22} />
  <path class="p-orig" d={targetPath} />
  {#if youPath}<path class="p-you" d={youPath} />{/if}
  {#each sylls as s, i (i)}
    <text class="pl" x={x(i, sylls.length)} y={H - 6} text-anchor="middle" font-weight={s.stressed ? 700 : 400}>{s.text}</text>
  {/each}
</svg>
