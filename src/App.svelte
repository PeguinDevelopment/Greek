<script lang="ts">
  import type { lessonsByArea } from './content';
  import { app } from './stores/app.svelte';
  import { router } from './stores/router.svelte';
  import AreaOverview from './ui/screens/AreaOverview.svelte';
  import Areas from './ui/screens/Areas.svelte';
  import Home from './ui/screens/Home.svelte';
  import LessonScreen from './ui/screens/LessonScreen.svelte';
  import Listening from './ui/screens/Listening.svelte';
  import MemoryScreen from './ui/screens/MemoryScreen.svelte';
  import Progress from './ui/screens/Progress.svelte';
  import RoundRoute from './ui/screens/RoundRoute.svelte';
  import StageTest from './ui/screens/StageTest.svelte';
  import ConjugateScreen from './ui/screens/ConjugateScreen.svelte';
  import VerbScreen from './ui/screens/VerbScreen.svelte';
  import VerbsScreen from './ui/screens/VerbsScreen.svelte';
  import Welcome from './ui/screens/Welcome.svelte';
  import WordsOverview from './ui/screens/WordsOverview.svelte';

  const OVERVIEW_AREAS = ['alphabet', 'grammar', 'sounds', 'shadowing', 'family'];
  const r = $derived(router.current);
  const [first = '', second = ''] = $derived(r.parts);
</script>

{#if !app.ready}
  <div class="loading">…</div>
{:else if !app.state.onboarded}
  <Welcome />
{:else if first === 'areas'}
  <Areas />
{:else if first === 'area' && OVERVIEW_AREAS.includes(second)}
  {#key second}<AreaOverview area={second as keyof typeof lessonsByArea} />{/key}
{:else if first === 'lesson'}
  <LessonScreen id={second} test={r.query.get('test') === '1'} />
{:else if first === 'round'}
  {#key r.path}<RoundRoute kind={second} a={r.parts[2]} b={r.parts[3]} />{/key}
{:else if first === 'words'}
  <WordsOverview />
{:else if first === 'words-test'}
  {#key second}<StageTest stage={Number(second)} />{/key}
{:else if first === 'verbs'}
  <VerbsScreen />
{:else if first === 'verb'}
  {#key second}<VerbScreen id={second} />{/key}
{:else if first === 'conjugate'}
  {#key r.query.toString()}<ConjugateScreen weak={r.query.get('weak') === '1'} />{/key}
{:else if first === 'memory'}
  <MemoryScreen />
{:else if first === 'listen'}
  <Listening />
{:else if first === 'progress'}
  <Progress />
{:else}
  <Home />
{/if}
