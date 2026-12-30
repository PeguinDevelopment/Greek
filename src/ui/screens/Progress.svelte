<script lang="ts">
  import { version } from '../../../package.json';
  import { words } from '../../content';
  import { StateFormatError } from '../../data/appState';
  import { backupFileName } from '../../data/backup';
  import { forecast, stats } from '../../domain/progress';
  import { speaker } from '../../services/speech';
  import { app } from '../../stores/app.svelte';
  import Icon from '../components/Icon.svelte';
  import TabBar from '../components/TabBar.svelte';

  const now = new Date();
  const s = $derived(stats(words, app.learner, app.scheduler, now));
  const fc = $derived(forecast(words, app.learner, app.scheduler, now, app.settings.minutesPerDay));
  const maxMin = $derived(Math.max(app.settings.minutesPerDay, ...fc.map((d) => d.minutes)));
  const weekday = (day: string) => new Date(`${day}T12:00:00`).toLocaleDateString('de-DE', { weekday: 'short' });
  const last7 = $derived(app.learner.history.slice(-7));
  const minutes7 = $derived(Math.round(last7.reduce((n, d) => n + d.seconds, 0) / 60));
  const newWords7 = $derived(last7.reduce((n, d) => n + d.newWords, 0));

  let message = $state<{ ok: boolean; text: string } | null>(null);
  let fileInput: HTMLInputElement;

  function download() {
    const blob = new Blob([app.exportBackup()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = backupFileName();
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    message = { ok: true, text: 'Backup gespeichert. Leg die Datei an einen sicheren Ort (z. B. Cloud).' };
  }

  async function upload(e: Event) {
    const file = (e.currentTarget as HTMLInputElement).files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      if (!confirm('Backup einspielen? Dein aktueller Fortschritt wird dabei ersetzt.')) return;
      app.importBackup(text);
      message = { ok: true, text: 'Backup eingespielt.' };
    } catch (err) {
      message = { ok: false, text: err instanceof StateFormatError ? err.message : 'Die Datei konnte nicht gelesen werden.' };
    } finally {
      fileInput.value = '';
    }
  }

  function reset() {
    if (confirm('Wirklich den ganzen Lernfortschritt löschen? Das lässt sich nur mit einem Backup rückgängig machen.')) {
      app.reset();
      message = { ok: true, text: 'Fortschritt zurückgesetzt.' };
    }
  }

  const retentionOptions = [
    { v: 0.85, label: 'locker' },
    { v: 0.9, label: 'normal' },
    { v: 0.95, label: 'gründlich' },
  ];
</script>

<div class="app">
  <main class="scroll">
    <div class="page-head"><div class="hello-gr">Fortschritt</div><div class="hello-de">Was du schon kannst – und was kommt</div></div>

    <div class="card stats3">
      <div><b>{s.learnedWords}</b><small>Wörter</small></div>
      <div><b>{s.retention30 === undefined ? '–' : `${Math.round(s.retention30 * 100)} %`}</b><small>richtig (30 Tage)</small></div>
      <div><b>{minutes7}</b><small>Minuten diese Woche</small></div>
    </div>
    {#if newWords7 > 0}<p class="sec-note" style="margin-top:0">{newWords7} neue Wörter in den letzten 7 Lerntagen.</p>{/if}

    <h3 class="sec">Die nächsten 7 Tage</h3>
    <div class="card">
      <div class="bars">
        {#each fc as d (d.day)}
          <div class="b"><small>{d.minutes}</small><i style="height:{Math.max(4, (d.minutes / maxMin) * 64)}px"></i><small>{weekday(d.day)}</small></div>
        {/each}
      </div>
      <p class="small">Geschätzte Minuten pro Tag. Was nicht ins Zeitbudget passt, verschiebt die App still auf später.</p>
    </div>

    <h3 class="sec">Einstellungen</h3>
    <div class="card settings">
      <div class="set"><span>Zeit pro Tag</span><span class="val">{app.settings.minutesPerDay} min</span></div>
      <input type="range" min="5" max="60" step="5" value={app.settings.minutesPerDay} oninput={(e) => app.setSettings({ minutesPerDay: +e.currentTarget.value })} aria-label="Minuten pro Tag" />
      <div class="set">
        <span>Wiederholen</span>
        <span class="seg">
          {#each retentionOptions as o (o.v)}
            <button class={{ on: app.settings.retention === o.v }} onclick={() => app.setSettings({ retention: o.v })}>{o.label}</button>
          {/each}
        </span>
      </div>
      <small>„gründlich“ heißt öfter wiederholen, dafür vergisst du weniger.</small>
      <div class="set"><span>Sprechtempo</span><span class="val">{Math.round(app.settings.speechRate * 100)} %</span></div>
      <input type="range" min="0.6" max="1.2" step="0.05" value={app.settings.speechRate} oninput={(e) => app.setSettings({ speechRate: +e.currentTarget.value })} aria-label="Sprechtempo" />
      <div class="set">
        <span>Koukos anzeigen</span>
        <button class={['switch', { on: app.settings.mascot }]} role="switch" aria-checked={app.settings.mascot} aria-label="Koukos anzeigen" onclick={() => app.setSettings({ mascot: !app.settings.mascot })}></button>
      </div>
      <div class="set">
        <span>Aufnahmen (Athina, Nestoras)</span>
        <span class="val">{speaker.recordingCount()}</span>
      </div>
      <div class="set">
        <span>Griechische Stimmen im Gerät</span>
        <span class="val">{speaker.voiceCount()}</span>
      </div>
      {#if speaker.voiceCount() === 0}
        <p class="note mt"><Icon name="alert" />Keine griechische Stimme im Gerät gefunden. Sie spricht nur Texte, für die es keine Aufnahme gibt. Unter Android: Einstellungen → Sprache → Text-in-Sprache → Google, Sprachdaten „Griechisch“ laden. Unter iOS: Bedienungshilfen → Gesprochene Inhalte → Stimmen.</p>
      {/if}
    </div>

    <h3 class="sec">Backup</h3>
    <div class="card backup">
      <p class="small" style="margin-top:0">Dein Fortschritt liegt nur auf diesem Gerät. Mit einem Backup kannst du ihn sichern oder auf ein anderes Gerät mitnehmen. Aufnahmen vom Partner sind nicht enthalten.</p>
      <p class="small">Letztes Backup: {app.state.lastBackupAt ? new Date(app.state.lastBackupAt).toLocaleDateString('de-DE') : 'noch keins'}</p>
      <div class="row-btns">
        <button class="btn secondary" onclick={download}><Icon name="download" />Exportieren</button>
        <button class="btn secondary" onclick={() => fileInput.click()}><Icon name="upload" />Importieren</button>
      </div>
      <input bind:this={fileInput} type="file" accept="application/json,.json" hidden onchange={upload} />
      {#if message}<p class="small" style="color:var(--{message.ok ? 'ok' : 'bad'})">{message.text}</p>{/if}
      <button class="btn ghost mt" onclick={reset}><Icon name="trash" />Fortschritt zurücksetzen</button>
    </div>
    <h3 class="sec">Quellen</h3>
    <div class="card">
      <p class="small" style="margin:0">
        Beispielsätze und Übersetzungen: <a href="https://tatoeba.org" target="_blank" rel="noopener">Tatoeba</a> (CC BY 2.0 FR).
        Wortformen und Grundformen: <a href="https://en.wiktionary.org" target="_blank" rel="noopener">Wiktionary</a> über kaikki.org (CC BY-SA).
        Verbtabellen: Wiktionary über kaikki.org (CC BY-SA).
        Bilder: <a href="https://openmoji.org" target="_blank" rel="noopener">OpenMoji</a> (CC BY-SA 4.0).
        Worthäufigkeit: <a href="https://github.com/hermitdave/FrequencyWords" target="_blank" rel="noopener">FrequencyWords</a> aus OpenSubtitles (CC BY-SA 4.0).
        Aufnahmen: künstliche Stimmen von Microsoft Azure (Athina, Nestoras).
        Deutsche Wortbedeutungen und die Sätze der ersten Wörter sind selbst geschrieben.
      </p>
    </div>
    <p class="small center-text mb">LearnGreek {version} · mit Koukos</p>
  </main>
  <TabBar active="progress" />
</div>
