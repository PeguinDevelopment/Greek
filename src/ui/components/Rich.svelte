<script lang="ts">
  import { parseRich } from '../rich';

  let { text }: { text: string } = $props();
  const segs = $derived(parseRich(text));
</script>

<span class="rich">{#each segs as s, i (i)}{#if s.kind === 'text'}{s.text}{:else if s.kind === 'b'}<b>{s.text}</b>{:else if s.kind === 'i'}<i>{s.text}</i>{:else if s.kind === 'hl'}<span class="hl">{s.text}</span>{:else if s.kind === 'st'}<span class="st">{s.text}</span>{:else}<span class="g-{s.kind}">{s.text}</span>{/if}{/each}</span>
