<script lang="ts">
  // Griechischer Satz, Wort für Wort antippbar. Nomen tragen ihre Genus-Farbe (mit Symbol für Farbschwäche),
  // das neue Wort ist gelb hinterlegt, unklare (angetippte) Wörter orange umrandet.
  import { getWord } from '../../content';
  import type { Sentence } from '../../domain/model';
  import { tokenize } from '../../domain/text';

  let {
    sentence,
    newWord,
    focus = [],
    unclear = [],
    size = '',
    ontap,
  }: { sentence: Sentence; newWord?: string; focus?: string[]; unclear?: string[]; size?: '' | 'sm' | 'lg'; ontap?: (wordId: string) => void } = $props();

  const tokens = $derived(
    tokenize(sentence.gr).map((t, i) => {
      const id = sentence.lemmas[i] ?? '';
      const w = getWord(id);
      return { ...t, id, gender: w?.pos === 'noun' ? w.gender : undefined };
    }),
  );
</script>

<p class="gr-sentence {size}" lang="el">
  {#each tokens as t, i (i)}{t.pre}<span
      class={[`w ${t.gender ? `g g-${t.gender}` : ''}`, { new: t.id === newWord, focus: focus.includes(t.id) && t.id !== newWord, unclear: unclear.includes(t.id) }]}
      role="button"
      tabindex="0"
      onclick={() => ontap?.(t.id)}
      onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && ontap?.(t.id)}>{t.word}</span>{t.post}{' '}{/each}
</p>
