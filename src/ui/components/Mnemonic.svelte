<script lang="ts">
  // Eigene Eselsbrücke zu einem Wort: eintragen, ändern, löschen. Wird beim Verlassen des Feldes gespeichert.
  import { onDestroy, untrack } from 'svelte';
  import { app } from '../../stores/app.svelte';
  import Icon from './Icon.svelte';

  let { wordId }: { wordId: string } = $props();
  let text = $state(untrack(() => app.learner.mnemonics[wordId] ?? ''));
  const save = () => {
    if (text.trim() !== (app.learner.mnemonics[wordId] ?? '')) app.setMnemonic(wordId, text);
  };
  onDestroy(save);
</script>

<div class="mnemo">
  <label for="mnemo-{wordId}"><Icon name="bulb" />Deine Eselsbrücke</label>
  <textarea id="mnemo-{wordId}" bind:value={text} onblur={save} placeholder="z. B. „καφές“ klingt wie „Café“" maxlength="300"></textarea>
</div>
