<script lang="ts">
  import type { lessonsByArea } from './content';
  import { app } from './stores/app.svelte';
  import { router } from './stores/router.svelte';
  import AreaOverview from './ui/screens/AreaOverview.svelte';
  import Areas from './ui/screens/Areas.svelte';
  import Home from './ui/screens/Home.svelte';
  import LessonScreen from './ui/screens/LessonScreen.svelte';
  import Listening from './ui/screens/Listening.svelte';
  import Progress from './ui/screens/Progress.svelte';
  import Session from './ui/screens/Session.svelte';
  import StageTest from './ui/screens/StageTest.svelte';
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
{:else if first === 'session'}
  <Session more={r.query.get('more') === '1'} />
{:else if first === 'words'}
  <WordsOverview />
{:else if first === 'words-test'}
  {#key second}<StageTest stage={Number(second)} />{/key}
{:else if first === 'listen'}
  <Listening />
{:else if first === 'progress'}
  <Progress />
{:else}
  <Home />
{/if}
