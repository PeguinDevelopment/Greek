<script lang="ts">
  import { untrack } from 'svelte';
  import { app } from '../../stores/app.svelte';
  import { speaker } from '../../services/speech';
  import Icon from './Icon.svelte';

  let {
    text,
    size = 'normal',
    slow = false,
    vary = false,
    recording,
    label = 'Anhören',
    autoplay = false,
    variant = 'round',
  }: {
    text: string;
    size?: 'sm' | 'normal' | 'xl';
    slow?: boolean;
    vary?: boolean;
    recording?: Blob;
    label?: string;
    autoplay?: boolean;
    /** round = runder Knopf, text = kleiner Knopf mit Beschriftung */
    variant?: 'round' | 'text';
  } = $props();

  let playing = $state(false);

  export async function play() {
    playing = true;
    const rate = app.settings.speechRate * (slow ? 0.65 : 1);
    await speaker.speak(text, { rate, vary, ...(recording ? { recording } : {}) });
    playing = false;
  }

  $effect(() => {
    const t = text;
    if (autoplay && t) untrack(() => void play());
    return () => speaker.stop();
  });
</script>

{#if variant === 'text'}
  <button class="btn secondary sm" onclick={play}><Icon name={slow ? 'slow' : 'play'} />{label}</button>
{:else}
  <button class={[`btn round ${size === 'xl' ? 'xl' : size === 'sm' ? 'sm' : ''}`, { playing }]} aria-label={label} onclick={play}>
  <Icon name={playing ? 'speaker' : 'play'} />
</button>
{/if}
