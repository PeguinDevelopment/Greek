<script lang="ts">
  // Stellt eine Runde beim Öffnen einmal zusammen; sie bleibt dann fest, auch wenn sich der Lernstand ändert.
  import { untrack } from 'svelte';
  import { app } from '../../stores/app.svelte';
  import { router } from '../../stores/router.svelte';
  import DoneCard from '../components/DoneCard.svelte';
  import TopBar from '../components/TopBar.svelte';
  import { roundFor } from '../vocab';
  import RoundScreen from './RoundScreen.svelte';

  let { kind, a, b }: { kind: string; a?: string; b?: string } = $props();
  const spec = untrack(() => roundFor(app, kind, a, b));
</script>

{#if spec && spec.items.length}
  <RoundScreen title={spec.title} items={spec.items} lesson={spec.lesson} pass={spec.pass} fallback={spec.fallback} />
{:else}
  <div class="app">
    <TopBar title={spec?.title ?? 'Üben'} close fallback={spec?.fallback ?? '/'} />
    <main class="scroll">
      <DoneCard title="Gerade nichts zu üben" text={kind === 'learn' ? 'Diese Lektion hast du schon ganz durch.' : 'Hier ist im Moment nichts fällig. Schau morgen wieder vorbei.'}>
        <button class="btn primary big" onclick={() => router.back(spec?.fallback ?? '/')}>Zurück</button>
      </DoneCard>
    </main>
  </div>
{/if}
