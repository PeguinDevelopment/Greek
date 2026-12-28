<script lang="ts">
  // Aufnahme-Knopf: einmal tippen startet, nochmal tippen stoppt.
  import { canRecord, Recorder, type Recording } from '../../services/recorder';
  import Icon from './Icon.svelte';

  let { onrecorded, size = 'xl', label = 'Aufnehmen' }: { onrecorded: (r: Recording) => void; size?: 'xl' | 'sm'; label?: string } = $props();
  const recorder = new Recorder();
  let active = $state(false);
  let error = $state<string | null>(null);

  async function toggle() {
    error = null;
    try {
      if (!active) {
        await recorder.start();
        active = true;
      } else {
        active = false;
        onrecorded(await recorder.stop());
      }
    } catch (e) {
      active = false;
      recorder.cancel();
      error = e instanceof DOMException && e.name === 'NotAllowedError' ? 'Bitte erlaube den Zugriff aufs Mikrofon.' : 'Aufnahme nicht möglich.';
    }
  }

  $effect(() => () => recorder.cancel());
</script>

{#if canRecord()}
  <button class={[`btn round mic ${size}`, { recording: active }]} aria-label={active ? 'Aufnahme stoppen' : label} onclick={toggle}>
    <Icon name={active ? 'stop' : 'mic'} />
  </button>
  {#if active}<span class="rec-state">Aufnahme läuft … zum Beenden tippen</span>{/if}
  {#if error}<span class="rec-state">{error}</span>{/if}
{:else}
  <small>Aufnehmen wird von diesem Browser nicht unterstützt.</small>
{/if}
