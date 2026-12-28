<script lang="ts">
  import Icon from './Icon.svelte';
  import Koukos from './Koukos.svelte';
  import Rich from './Rich.svelte';

  let { correct, text = '', praise = true }: { correct: boolean; text?: string; praise?: boolean } = $props();
</script>

<div class="feedback {correct ? 'good' : 'bad'}">
  <div class="row">
    <div class="grow">
      <b class="fb-title"><Icon name={correct ? 'check' : 'info'} />{correct ? 'Richtig!' : 'Nicht ganz'}</b>
      {#if text}<p><Rich {text} /></p>{/if}
    </div>
    {#if correct && praise}<Koukos mood="happy" size={44} />{/if}
  </div>
</div>
