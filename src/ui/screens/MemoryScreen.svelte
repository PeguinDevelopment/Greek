<script lang="ts">
  // Alphabet-Memory (KONZEPT.md 4.2): Paare aufdecken. Freies Training, die beste Runde je Einstellung wird gespeichert.
  import { onDestroy } from 'svelte';
  import { letterKind, letters, LETTER_KINDS, type LetterKind } from '../../content';
  import { buildDeck, isPair, PAIR_SIZES, settingKey, type MemoryCard, type PairType } from '../../domain/memory';
  import { itemId } from '../../domain/model';
  import { speaker } from '../../services/speech';
  import { app } from '../../stores/app.svelte';
  import DoneCard from '../components/DoneCard.svelte';
  import Icon from '../components/Icon.svelte';
  import TopBar from '../components/TopBar.svelte';

  type Selection = 'learned' | 'all' | LetterKind;
  const TYPES: { id: PairType; title: string }[] = [
    { id: 'case', title: 'groß ↔ klein' },
    { id: 'sound', title: 'Buchstabe ↔ Laut' },
    { id: 'word', title: 'Buchstabe ↔ Wort' },
  ];
  const SELECTIONS: { id: Selection; title: string }[] = [
    { id: 'learned', title: 'gelernte' },
    { id: 'all', title: 'alle' },
    ...LETTER_KINDS.map((k) => ({ id: k.id as Selection, title: k.title })),
  ];
  const FLIP_BACK_MS = 900;

  let type = $state<PairType>('case');
  let pairs = $state<number>(6);
  let selection = $state<Selection>('learned');
  let deck = $state<MemoryCard[] | null>(null);
  let openKeys = $state<string[]>([]);
  let found = $state<Set<string>>(new Set());
  let moves = $state(0);
  let seconds = $state(0);
  let newBest = $state(false);
  let timer: ReturnType<typeof setInterval> | undefined;
  let busy = false;

  const pool = $derived(
    letters.filter((l) =>
      selection === 'learned' ? !!app.learner.items[itemId('letter', l.id)] : selection === 'all' ? true : letterKind(l.id) === selection,
    ),
  );
  const key = $derived(settingKey(type, pairs, selection));
  const best = $derived(app.learner.memory[key]);
  const finished = $derived(!!deck && found.size * 2 === deck.length);

  function start() {
    deck = buildDeck(pool, type, pairs, Math.random);
    openKeys = [];
    found = new Set();
    moves = 0;
    seconds = 0;
    newBest = false;
    clearInterval(timer);
    timer = setInterval(() => seconds++, 1000);
  }

  function flip(c: MemoryCard) {
    if (busy || !deck || found.has(c.letterId) || openKeys.includes(c.key)) return;
    void speaker.speak(c.speak, { rate: app.settings.speechRate });
    openKeys = [...openKeys, c.key];
    if (openKeys.length < 2) return;
    moves++;
    const [a, b] = openKeys.map((k) => deck!.find((x) => x.key === k)!);
    if (isPair(a!, b!)) {
      found = new Set([...found, a!.letterId]);
      openKeys = [];
      if (found.size * 2 === deck.length) {
        clearInterval(timer);
        newBest = app.recordMemory(key, moves, seconds);
      }
    } else {
      busy = true;
      setTimeout(() => {
        openKeys = [];
        busy = false;
      }, FLIP_BACK_MS);
    }
  }

  onDestroy(() => clearInterval(timer));
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
</script>

<div class="app">
  <TopBar title="Buchstaben-Memory" sub={deck ? `${found.size} von ${deck.length / 2} Paaren` : 'Paare finden'} fallback="/area/alphabet" onback={deck && !finished ? () => { clearInterval(timer); deck = null; } : undefined} />
  <main class="scroll">
    {#if !deck}
      <div class="card">
        <div class="opt-group"><b>Paare</b>
          <div class="pills">{#each TYPES as t (t.id)}<button class={{ on: type === t.id }} onclick={() => (type = t.id)}>{t.title}</button>{/each}</div>
        </div>
        <div class="opt-group"><b>Anzahl</b>
          <div class="pills">{#each PAIR_SIZES as n (n)}<button class={{ on: pairs === n }} onclick={() => (pairs = n)}>{n} Paare</button>{/each}</div>
        </div>
        <div class="opt-group"><b>Buchstaben</b>
          <div class="pills">{#each SELECTIONS as s (s.id)}<button class={{ on: selection === s.id }} onclick={() => (selection = s.id)}>{s.title}</button>{/each}</div>
        </div>
        {#if pool.length < 2}
          <p class="small"><Icon name="info" /> {selection === 'learned' ? 'Du hast noch zu wenige Buchstaben gelernt. Wähle „alle“ oder eine Art.' : 'Zu wenige Buchstaben in dieser Auswahl.'}</p>
        {:else if pool.length < pairs}
          <p class="small"><Icon name="info" /> Hier gibt es nur {pool.length} Buchstaben – es werden so viele Paare wie möglich gelegt.</p>
        {/if}
        {#if best}<p class="small">Beste Runde: <b>{best.moves} Züge</b> in {fmt(best.seconds)}</p>{/if}
        <button class="btn primary big mt" disabled={pool.length < 2} onclick={start}><Icon name="cards" />Los geht's</button>
      </div>
    {:else if finished}
      <DoneCard title={newBest ? 'Neuer Rekord!' : 'Alle Paare gefunden'} text="{moves} Züge in {fmt(seconds)}{!newBest && best ? ` · Rekord: ${best.moves} Züge` : ''}">
        <div class="sheet-actions">
          <button class="btn secondary" onclick={() => (deck = null)}>Einstellungen</button>
          <button class="btn primary" onclick={start}>Nochmal</button>
        </div>
      </DoneCard>
    {:else}
      <div class="mem-stats"><span>{moves} {moves === 1 ? "Zug" : "Züge"}</span><span>{fmt(seconds)}</span></div>
      <div class="mem-grid">
        {#each deck as c (c.key)}
          {const isOpen = $derived(openKeys.includes(c.key))}
          {const isFound = $derived(found.has(c.letterId))}
          <button class={['mem-card', { open: isOpen, found: isFound }]} onclick={() => flip(c)} aria-label={isOpen || isFound ? c.text : 'verdeckte Karte'}>
            {#if isOpen || isFound}
              <span class={c.face === 'sound' ? 'sound' : c.face === 'word' ? 'word' : ''} lang={c.face === 'sound' ? 'de' : 'el'}>{c.text}</span>
            {:else}<Icon name="cards" />{/if}
          </button>
        {/each}
      </div>
    {/if}
  </main>
</div>
