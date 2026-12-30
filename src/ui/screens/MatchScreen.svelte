<script lang="ts">
  // Buchstaben zuordnen (KONZEPT.md 4.2): alle Karten offen, links antippen, rechts das Passende antippen.
  // Richtige Paare werden grün, falsche blinken kurz rot. Gezählt werden Fehler und Zeit.
  import { onDestroy } from 'svelte';
  import { getLetter, letterKind, letters, LETTER_KINDS, type LetterKind } from '../../content';
  import { buildRound, canPlay, MATCH_SIZES, settingKey, type MatchCard, type MatchRound, type MatchType } from '../../domain/match';
  import { itemId } from '../../domain/model';
  import { speaker } from '../../services/speech';
  import { app } from '../../stores/app.svelte';
  import DoneCard from '../components/DoneCard.svelte';
  import Icon from '../components/Icon.svelte';
  import TopBar from '../components/TopBar.svelte';

  type Selection = 'learned' | 'all' | LetterKind;
  type Side = 'left' | 'right';
  const TYPES: { id: MatchType; title: string; example: string }[] = [
    { id: 'sound', title: 'Buchstabe → Laut', example: 'Β β → w' },
    { id: 'name', title: 'Buchstabe → Name', example: 'Υ υ → Ipsilon' },
    { id: 'nameSound', title: 'Name → Laut', example: 'Alfa → a' },
  ];
  const SELECTIONS: { id: Selection; title: string }[] = [
    { id: 'learned', title: 'gelernte' },
    { id: 'all', title: 'alle' },
    ...LETTER_KINDS.map((k) => ({ id: k.id as Selection, title: k.title })),
  ];
  const WRONG_MS = 700;

  let type = $state<MatchType>('sound');
  let pairs = $state<number>(6);
  let selection = $state<Selection>('learned');
  let round = $state<MatchRound | null>(null);
  let picked = $state<{ side: Side; card: MatchCard } | null>(null);
  let wrong = $state<{ left: string; right: string } | null>(null);
  let done = $state<Set<string>>(new Set());
  let mistakes = $state(0);
  let seconds = $state(0);
  let newBest = $state(false);
  let timer: ReturnType<typeof setInterval> | undefined;

  const pool = $derived(
    letters.filter(
      (l) =>
        canPlay(l, type) &&
        (selection === 'learned' ? !!app.learner.items[itemId('letter', l.id)] : selection === 'all' ? true : letterKind(l.id) === selection),
    ),
  );
  const key = $derived(settingKey(type, pairs, selection));
  const best = $derived(app.learner.match[key]);
  const finished = $derived(!!round && done.size === round.left.length);

  function start() {
    round = buildRound(pool, type, pairs, Math.random);
    picked = null;
    wrong = null;
    done = new Set();
    mistakes = 0;
    seconds = 0;
    newBest = false;
    clearInterval(timer);
    timer = setInterval(() => seconds++, 1000);
  }

  function tap(side: Side, card: MatchCard) {
    if (!round || done.has(card.letterId) || wrong) return;
    if (!picked || picked.side === side) {
      // erste Karte (oder andere Karte auf derselben Seite)
      picked = { side, card };
      if (side === 'left') void speaker.speak(getLetter(card.letterId)?.sample ?? card.text, { rate: app.settings.speechRate });
      return;
    }
    const [l, r] = side === 'right' ? [picked.card, card] : [card, picked.card];
    picked = null;
    if (l.letterId === r.letterId) {
      done = new Set([...done, l.letterId]);
      void speaker.speak(getLetter(l.letterId)?.sample ?? l.text, { rate: app.settings.speechRate });
      if (done.size === round.left.length) {
        clearInterval(timer);
        newBest = app.recordMatch(key, mistakes, seconds);
      }
    } else {
      mistakes++;
      wrong = { left: l.letterId, right: r.letterId };
      setTimeout(() => (wrong = null), WRONG_MS);
    }
  }

  onDestroy(() => clearInterval(timer));
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const cls = (side: Side, c: MatchCard) => [
    'match-card',
    {
      latin: c.latin,
      sel: picked?.side === side && picked.card.letterId === c.letterId,
      ok: done.has(c.letterId),
      bad: wrong?.[side] === c.letterId,
    },
  ];
</script>

<div class="app">
  <TopBar title="Buchstaben zuordnen" sub={round ? `${done.size} von ${round.left.length} Paaren` : 'Was gehört zusammen?'} fallback="/area/alphabet" onback={round && !finished ? () => { clearInterval(timer); round = null; } : undefined} />
  <main class="scroll">
    {#if !round}
      <div class="card">
        <div class="opt-group"><b>Was zuordnen?</b>
          <div class="modes">
            {#each TYPES as t (t.id)}
              <button class={['mode', { on: type === t.id }]} onclick={() => (type = t.id)}>
                <span><b>{t.title}</b><small class="muted-t">z. B. {t.example}</small></span>
                {#if type === t.id}<Icon name="check" />{/if}
              </button>
            {/each}
          </div>
        </div>
        <div class="opt-group"><b>Anzahl</b>
          <div class="pills">{#each MATCH_SIZES as n (n)}<button class={{ on: pairs === n }} onclick={() => (pairs = n)}>{n} Paare</button>{/each}</div>
        </div>
        <div class="opt-group"><b>Buchstaben</b>
          <div class="pills">{#each SELECTIONS as s (s.id)}<button class={{ on: selection === s.id }} onclick={() => (selection = s.id)}>{s.title}</button>{/each}</div>
        </div>
        {#if pool.length < 2}
          <p class="small"><Icon name="info" /> {selection === 'learned' ? 'Du hast noch zu wenige Buchstaben gelernt. Wähle „alle“ oder eine Art.' : type !== 'sound' ? 'Namen gibt es nur für einzelne Buchstaben, nicht für Kombinationen.' : 'Zu wenige Buchstaben in dieser Auswahl.'}</p>
        {:else if pool.length < pairs}
          <p class="small"><Icon name="info" /> Hier gibt es nur {pool.length} Buchstaben – es kommen so viele Paare wie möglich.</p>
        {/if}
        {#if best}<p class="small">Beste Runde: <b>{best.mistakes} Fehler</b> in {fmt(best.seconds)}</p>{/if}
        <button class="btn primary big mt" disabled={pool.length < 2} onclick={start}><Icon name="play" />Los geht's</button>
      </div>
    {:else if finished}
      <DoneCard title={newBest ? 'Neuer Rekord!' : 'Alles zugeordnet'} text="{mistakes} Fehler in {fmt(seconds)}{!newBest && best ? ` · Rekord: ${best.mistakes} Fehler` : ''}">
        <div class="sheet-actions">
          <button class="btn secondary" onclick={() => (round = null)}>Einstellungen</button>
          <button class="btn primary" onclick={start}>Nochmal</button>
        </div>
      </DoneCard>
    {:else}
      <div class="match-stats"><span>{mistakes} Fehler</span><span>{fmt(seconds)}</span></div>
      <p class="small" style="margin-top:0">Tippe links eine Karte an und dann rechts, was dazugehört.</p>
      <div class="match-grid">
        <div class="match-col">
          {#each round.left as c (c.letterId)}<button class={cls('left', c)} lang={c.latin ? 'de' : 'el'} disabled={done.has(c.letterId)} onclick={() => tap('left', c)}>{c.text}</button>{/each}
        </div>
        <div class="match-col">
          {#each round.right as c (c.letterId)}<button class={cls('right', c)} lang={c.latin ? 'de' : 'el'} disabled={done.has(c.letterId)} onclick={() => tap('right', c)}>{c.text}</button>{/each}
        </div>
      </div>
    {/if}
  </main>
</div>
