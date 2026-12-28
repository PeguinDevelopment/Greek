<script lang="ts">
  // Wählt den passenden Lektions-Bildschirm nach Bereich.
  import { getLesson, type AlphabetLesson, type FamilySituation, type GrammarLesson, type ShadowLesson, type SoundSet } from '../../content';
  import TopBar from '../components/TopBar.svelte';
  import AlphabetLessonScreen from './AlphabetLessonScreen.svelte';
  import FamilyLessonScreen from './FamilyLessonScreen.svelte';
  import GrammarLessonScreen from './GrammarLessonScreen.svelte';
  import ShadowLessonScreen from './ShadowLessonScreen.svelte';
  import SoundLessonScreen from './SoundLessonScreen.svelte';

  let { id, test = false }: { id: string; test?: boolean } = $props();
  const lesson = $derived(getLesson(id));
</script>

{#key id + test}
  {#if lesson?.area === 'alphabet'}
    <AlphabetLessonScreen lesson={lesson as AlphabetLesson} {test} />
  {:else if lesson?.area === 'grammar'}
    <GrammarLessonScreen lesson={lesson as GrammarLesson} {test} />
  {:else if lesson?.area === 'sounds'}
    <SoundLessonScreen lesson={lesson as SoundSet} />
  {:else if lesson?.area === 'shadowing'}
    <ShadowLessonScreen lesson={lesson as ShadowLesson} />
  {:else if lesson?.area === 'family'}
    <FamilyLessonScreen lesson={lesson as FamilySituation} />
  {:else}
    <div class="app"><TopBar title="Nicht gefunden" /><main class="scroll"><p>Diese Lektion gibt es nicht.</p></main></div>
  {/if}
{/key}
