// Inhalte aller Demo-Bildschirme. Gleiche Inhalte für alle Varianten, nur das Design (CSS) unterscheidet sich.

const P = {
  play: '<polygon points="8,5 19,12 8,19" fill="currentColor" stroke="none"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  speaker: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/>',
  home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  headphones: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="7" rx="1.5"/><rect x="17" y="14" width="4" height="7" rx="1.5"/>',
  chart: '<path d="M5 20V11M11 20V5M17 20v-6M3 20h18"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  alert: '<path d="M12 3.5l9.5 17h-19z"/><path d="M12 10v4.5M12 17.5v.3"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>',
  book: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13.5c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5V20"/>',
  table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9.5h18M9.5 4v16"/>',
  ear: '<path d="M7 9.5a5 5 0 0 1 10 0c0 3.5-3.5 4-3.5 7a2.5 2.5 0 0 1-5 0"/><path d="M10 10a2 2 0 0 1 4 0"/>',
  wave: '<path d="M3 12h1.5M7 8.5v7M11 5v14M15 8v8M19 10v4M21 12h0"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 5a3 3 0 0 1 0 6M21 20a6 6 0 0 0-3.5-5.5"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M4 20h16"/>',
  upload: '<path d="M12 15V4M7 9l5-5 5 5M4 20h16"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.3"/>',
  slow: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2"/>',
};
export const icon = (n, cls = '') =>
  `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[n]}</svg>`;

export const status = `<div class="statusbar"><span>9:41</span><span class="sb-r"><i></i><i></i><i></i><b></b></span></div>`;

const tabbar = (active) => {
  const t = [
    ['home', 'Heute'],
    ['grid', 'Bereiche'],
    ['headphones', 'Zuhören'],
    ['chart', 'Fortschritt'],
  ];
  return `<nav class="tabbar">${t
    .map(([i, l]) => `<a class="tab ${l === active ? 'on' : ''}">${icon(i)}<span>${l}</span></a>`)
    .join('')}</nav>`;
};

export const top = (title, sub = '', opts = {}) => `
<header class="topbar ${opts.cls || ''}">
  ${opts.back === false ? '' : `<button class="iconbtn">${icon(opts.close ? 'close' : 'back')}</button>`}
  <div class="tb-text"><div class="tb-title">${title}</div>${sub ? `<div class="tb-sub">${sub}</div>` : ''}</div>
  ${opts.right || ''}
</header>`;

export const progress = (v, label = '') =>
  `<div class="progress"><div class="bar"><div style="width:${v}%"></div></div>${label ? `<span>${label}</span>` : ''}</div>`;

const wavebars = (n = 38, seed = 3) => {
  let s = seed, out = '';
  for (let i = 0; i < n; i++) {
    s = (s * 9301 + 49297) % 233280;
    const h = 18 + Math.round((s / 233280) * 70 * Math.sin((i / n) * Math.PI + 0.3) ** 0.6);
    out += `<i style="height:${Math.max(10, h)}%"></i>`;
  }
  return `<div class="wavebars">${out}</div>`;
};

// Genus: m = maskulin, f = feminin, n = neutral. Farbe UND Form (■ ● ▲), damit es auch bei Farbschwäche funktioniert.
const g = (gen, txt) => `<span class="g g-${gen}">${txt}</span>`;
const st = (t) => `<span class="st">${t}</span>`; // betonte Silbe

const areaIcon = { alpha: 'Αα', words: icon('book'), gram: icon('table'), laute: icon('ear'), nach: icon('wave'), hoer: icon('headphones'), fam: icon('users') };

export const screens = [
  // ───────────────────────── 01 Start
  {
    id: '01-start',
    title: 'Startseite',
    html: () => `${status}
<main class="scroll">
  <div class="hello">
    <div class="hello-gr">Καλημέρα!</div>
    <div class="hello-de">Guten Morgen · Tag 23</div>
  </div>

  <section class="card hero">
    <div class="hero-top">
      <div>
        <div class="eyebrow">Heute lernen</div>
        <div class="hero-title">ca. 20 Minuten</div>
      </div>
      <div class="ring" style="--p:0"><span>0%</span></div>
    </div>
    <ul class="hero-list">
      <li><b>8</b> neue Sätze <em>· 8 neue Wörter</em></li>
      <li><b>31</b> Wiederholungen <em>· davon 19 in den neuen Sätzen</em></li>
      <li><b>1</b> Grammatik-Lektion <em>· Akkusativ</em></li>
    </ul>
    <button class="btn primary big">Los geht's ${icon('arrow')}</button>
  </section>

  <h3 class="sec">Als Nächstes empfohlen</h3>
  <div class="reco">
    <a class="reco-item"><span class="ai a-gram">${areaIcon.gram}</span><span><b>Akkusativ</b><small>Grammatik · Lektion 3</small></span>${icon('arrow', 'chev')}</a>
    <a class="reco-item"><span class="ai a-laute">${areaIcon.laute}</span><span><b>πότε oder ποτέ?</b><small>Laute unterscheiden · Betonung</small></span>${icon('arrow', 'chev')}</a>
  </div>

  <h3 class="sec">Bereiche</h3>
  <div class="areas">
    <a class="area"><span class="ai a-alpha">${areaIcon.alpha}</span><b>Alphabet &amp; Aussprache</b><small class="done">${icon('check')} abgeschlossen</small></a>
    <a class="area"><span class="ai a-words">${areaIcon.words}</span><b>Wortschatz</b><small>Stufe 3 · 264 Wörter</small></a>
    <a class="area"><span class="ai a-gram">${areaIcon.gram}</span><b>Grammatik</b><small>2 von 7 Lektionen</small></a>
    <a class="area"><span class="ai a-laute">${areaIcon.laute}</span><b>Laute unterscheiden</b><small>4 von 9 Sets</small></a>
    <a class="area"><span class="ai a-nach">${areaIcon.nach}</span><b>Nachsprechen</b><small>12 Sätze geübt</small></a>
    <a class="area muted"><span class="ai a-fam">${areaIcon.fam}</span><b>Mit der Familie sprechen</b><small>ab Stufe 4</small></a>
  </div>
</main>
${tabbar('Heute')}`,
  },

  // ───────────────────────── 02 Alphabet-Lektion
  {
    id: '02-alphabet-lektion',
    title: 'Alphabet: Falsche Freunde',
    html: () => `${status}
${top('Falsche Freunde', 'Alphabet · Lektion 3 von 8', { close: true })}
${progress(40, '4 / 10')}
<main class="scroll pad">
  <section class="card letter-card">
    <div class="letter-pair"><span class="big-letter">Ρ</span><span class="big-letter small">ρ</span></div>
    <div class="letter-sound">klingt wie <b>r</b> <span class="muted-t">(kurz gerollt)</span></div>
    <button class="btn round audio">${icon('speaker')}</button>
    <div class="warn-chip">${icon('alert')} Sieht aus wie P – ist aber ein R</div>
  </section>

  <section class="card">
    <div class="eyebrow">Im echten Wort</div>
    <div class="example-word">${st('Ρό')}δος</div>
    <div class="example-de">Rhodos</div>
    <button class="btn secondary">${icon('speaker')} Anhören</button>
  </section>

  <h3 class="sec">Alle falschen Freunde</h3>
  <div class="ff-grid">
    <div class="ff"><b>Ρ</b><span>r</span></div>
    <div class="ff"><b>Η</b><span>i</span></div>
    <div class="ff"><b>Ν</b><span>n</span></div>
    <div class="ff"><b>Υ</b><span>i</span></div>
    <div class="ff"><b>Β</b><span>w</span></div>
    <div class="ff"><b>Χ</b><span>ch</span></div>
  </div>
</main>
<footer class="actions"><button class="btn primary big">Weiter ${icon('arrow')}</button></footer>`,
  },

  // ───────────────────────── 03 Alphabet: Lesen + i-Laute
  {
    id: '03-alphabet-lesen',
    title: 'Alphabet: Wort lesen',
    html: () => `${status}
${top('Lies laut vor', 'Alphabet · Lesetraining', { close: true })}
${progress(70, '7 / 10')}
<main class="scroll pad">
  <section class="card read-card">
    <div class="read-word">τη${st('λέ')}φωνο</div>
    <div class="syll">ti · <b>lé</b> · fo · no</div>
    <div class="example-de">Telefon</div>
    <div class="hint-row">
      <span class="chip">η = i</span><span class="chip">φ = f</span><span class="chip">ω = o</span><span class="chip accent">´ = betont</span>
    </div>
    <button class="btn secondary">${icon('speaker')} So klingt es</button>
  </section>

  <section class="card info-card">
    <div class="eyebrow">${icon('info')} Gut zu wissen</div>
    <p>Alle diese Schreibweisen klingen wie <b>i</b>:</p>
    <div class="i-row"><span>ι</span><span>η</span><span>υ</span><span>ει</span><span>οι</span><span>υι</span></div>
    <p class="small">Lesen ist also leicht. Welche man beim Schreiben nimmt, kommt später: <a class="ilink">${icon('link')} Vertiefung Rechtschreibung</a></p>
  </section>
</main>
<footer class="actions two">
  <button class="btn secondary big">Noch nicht</button>
  <button class="btn primary big">Richtig gelesen</button>
</footer>`,
  },

  // ───────────────────────── 04 Heute lernen: Hören → Verstehen
  {
    id: '04-satz-hoeren',
    title: 'Heute lernen: Hören → Verstehen',
    html: () => `${status}
${top('Heute lernen', 'Satz 5 von 39 · noch ca. 14 min', { close: true })}
${progress(13)}
<main class="scroll pad">
  <div class="cardtype">${icon('headphones')} Hören → Verstehen</div>
  <section class="card sentence-card">
    <button class="btn round audio xl">${icon('play')}</button>
    ${wavebars()}
    <div class="speed"><span class="on">normal</span><span>${icon('slow')} langsam</span></div>
    <div class="divider"><span>aufgedeckt</span></div>
    <div class="gr-sentence">
      <span class="w">Θέλω</span> <span class="w">να</span> <span class="w">πάω</span> <span class="w">στη</span> ${g('f', 'μαμά')} <span class="w">μου</span> <span class="w new">αύριο</span>.
    </div>
    <div class="de-sentence">Ich will morgen zu meiner Mama fahren.</div>
    <div class="newword"><span class="tag-new">NEU</span> <b>αύριο</b> – morgen</div>
    <div class="tapnote">${icon('info')} Tippe ein Wort an, wenn es unklar war</div>
  </section>
</main>
<footer class="actions rate">
  <div class="rate-label">Wie gut hast du's verstanden?</div>
  <div class="rate-row">
    <button class="btn rate r1">Gar nicht</button>
    <button class="btn rate r2">Mit Mühe</button>
    <button class="btn rate r3">Gut</button>
    <button class="btn rate r4">Leicht</button>
  </div>
</footer>`,
  },

  // ───────────────────────── 05 Heute lernen: Sprechen
  {
    id: '05-satz-sprechen',
    title: 'Heute lernen: Sag es auf Griechisch',
    html: () => `${status}
${top('Heute lernen', 'Satz 6 von 39 · noch ca. 13 min', { close: true })}
${progress(15)}
<main class="scroll pad">
  <div class="cardtype">${icon('mic')} Sag es auf Griechisch</div>
  <section class="card prompt-card">
    <div class="de-prompt">„Ich weiß es nicht.“</div>
    <button class="btn round mic xl recording">${icon('mic')}</button>
    <div class="rec-label">Aufgenommen · 1,4 s</div>
  </section>
  <section class="card compare">
    <div class="cmp-row"><button class="btn round audio sm">${icon('play')}</button><div><div class="cmp-l">Original</div><div class="gr-sentence sm"><span class="w">Δεν</span> <span class="w">το</span> <span class="w">ξ${st('έ')}ρω</span>.</div></div></div>
    <div class="cmp-row"><button class="btn round audio sm alt">${icon('play')}</button><div><div class="cmp-l">Deine Aufnahme</div>${wavebars(24, 11)}</div></div>
    <a class="ilink">${icon('link')} Warum steht <b>το</b> vor dem Verb? · Grammatik 3</a>
  </section>
</main>
<footer class="actions rate">
  <div class="rate-label">Wäre das verständlich gewesen?</div>
  <div class="rate-row three">
    <button class="btn rate r1">Nein</button>
    <button class="btn rate r2">Fast</button>
    <button class="btn rate r4">Ja</button>
  </div>
</footer>`,
  },

  // ───────────────────────── 06 Wortansicht
  {
    id: '06-wortansicht',
    title: 'Wortansicht (Bottom Sheet)',
    html: () => `${status}
${top('Heute lernen', 'Satz 9 von 39', { close: true })}
<main class="scroll pad dimmed">
  <section class="card sentence-card">
    <div class="gr-sentence"><span class="w">Το</span> ${g('n', 'σπίτι')} <span class="w">μας</span> <span class="w">είναι</span> <span class="w">κοντά</span>.</div>
    <div class="de-sentence">Unser Haus ist in der Nähe.</div>
  </section>
</main>
<div class="backdrop"></div>
<section class="sheet">
  <div class="grabber"></div>
  <div class="word-head">
    <div><div class="word-big">${g('n', 'το σπ<span class="st">ί</span>τι')}</div><div class="word-de">das Haus, das Zuhause</div></div>
    <button class="btn round audio">${icon('speaker')}</button>
  </div>
  <div class="chips"><span class="chip">Nomen</span><span class="chip g-n-chip">▲ neutral</span><span class="chip">Platz 84 der häufigsten Wörter</span></div>
  <table class="mini">
    <tr><th></th><th>Einzahl</th><th>Mehrzahl</th></tr>
    <tr><td>Nominativ</td><td>το σπίτ<b class="end">ι</b></td><td>τα σπίτ<b class="end">ια</b></td></tr>
    <tr><td>Akkusativ</td><td>το σπίτ<b class="end">ι</b></td><td>τα σπίτ<b class="end">ια</b></td></tr>
  </table>
  <div class="eyebrow">Auch in</div>
  <ul class="ex-list">
    <li><span class="gr">Πάμε σπίτι;</span><span class="de">Gehen wir nach Hause?</span></li>
    <li><span class="gr">Είμαι στο σπίτι.</span><span class="de">Ich bin zu Hause.</span></li>
  </ul>
  <div class="memory"><span>Merkstärke</span><div class="dots"><i class="on"></i><i class="on"></i><i class="on"></i><i></i><i></i></div><small>Fundament-Wort bald erreicht</small></div>
  <div class="sheet-actions"><button class="btn secondary">Kenn ich schon</button><button class="btn ghost">Problemwort melden</button></div>
</section>`,
  },

  // ───────────────────────── 07 Wortschatz-Übersicht
  {
    id: '07-wortschatz-uebersicht',
    title: 'Übersicht Wortschatz',
    html: () => `${status}
${top('Wortschatz', '264 von 1000 Wörtern', { back: true })}
<main class="scroll pad">
  <section class="card stats3">
    <div><b>264</b><small>gelernt</small></div>
    <div><b>141</b><small>Fundament-Wörter</small></div>
    <div><b>6</b><small>Problemwörter</small></div>
  </section>
  <div class="lessons">
    <div class="lesson done"><span class="dot">${icon('check')}</span><div class="l-main"><b>Stufe 1</b><small>Wörter 1–100 · z. B. και, είμαι, θέλω</small></div></div>
    <div class="lesson done"><span class="dot">${icon('check')}</span><div class="l-main"><b>Stufe 2</b><small>Wörter 101–200</small></div></div>
    <div class="lesson current"><span class="dot">3</span><div class="l-main"><b>Stufe 3</b><small>Wörter 201–300</small>${progress(64, '64 / 100')}</div></div>
    <div class="lesson side"><span class="dot">${areaIcon.fam}</span><div class="l-main"><b>Familien-Paket</b><small>Verwandtschaft, Essen, Feste · 38 / 80</small>${progress(47)}</div></div>
    <div class="lesson"><span class="dot">4</span><div class="l-main"><b>Stufe 4</b><small>Wörter 301–400</small><a class="skip">Test zum Überspringen ${icon('arrow')}</a></div></div>
    <div class="lesson"><span class="dot">5</span><div class="l-main"><b>Stufe 5</b><small>Wörter 401–500</small><a class="skip">Test zum Überspringen ${icon('arrow')}</a></div></div>
    <div class="lesson"><span class="dot">6</span><div class="l-main"><b>Stufe 6</b><small>Wörter 501–600</small></div></div>
    <div class="lesson"><span class="dot">7</span><div class="l-main"><b>Stufe 7</b><small>Wörter 601–700</small></div></div>
  </div>
</main>
${tabbar('Bereiche')}`,
  },

  // ───────────────────────── 08 Grammatik-Übersicht
  {
    id: '08-grammatik-uebersicht',
    title: 'Übersicht Grammatik',
    html: () => `${status}
${top('Grammatik', '2 von 7 Lektionen · 0 von 4 Vertiefungen', { back: true })}
<main class="scroll pad">
  <div class="lessons">
    <div class="lesson done"><span class="dot">${icon('check')}</span><div class="l-main"><b>1 · Artikel &amp; Genus</b><small>ο / η / το · είμαι, έχω</small></div></div>
    <div class="lesson done"><span class="dot">${icon('check')}</span><div class="l-main"><b>2 · Gegenwart &amp; Verneinung</b><small>θέλω, μιλάω · δεν</small></div></div>
    <div class="lesson current"><span class="dot">3</span><div class="l-main"><b>3 · Akkusativ &amp; kurze Pronomen</b><small>τον φίλο · το ξέρω</small><span class="badge rec">Empfohlen – deine Wörter brauchen das jetzt</span></div></div>
    <div class="lesson"><span class="dot">4</span><div class="l-main"><b>4 · να + Verb</b><small>θέλω να πάω</small></div></div>
    <div class="lesson missing"><span class="dot">5</span><div class="l-main"><b>5 · Zukunft &amp; Aspekt</b><small>θα · einmal oder andauernd?</small><span class="badge miss">${icon('alert')} Voraussetzung fehlt</span></div></div>
    <div class="lesson"><span class="dot">6</span><div class="l-main"><b>6 · Vergangenheit &amp; Aufforderungen</b><small>πήγα, είδα · δώσ' το</small></div></div>
    <div class="lesson"><span class="dot">7</span><div class="l-main"><b>7 · -ομαι-Verben, Genitiv, Adjektive</b><small>έρχομαι · του φίλου</small></div></div>
  </div>
  <h3 class="sec">Vertiefungen <span class="opt">optional</span></h3>
  <div class="lessons deep">
    <div class="lesson opt"><span class="dot">+</span><div class="l-main"><b>Aspekt in schwierigen Fällen</b><small>Gewohnheiten &amp; Nebensätze</small></div></div>
    <div class="lesson opt"><span class="dot">+</span><div class="l-main"><b>Wandernde Betonung</b><small>άνθρωπος → ανθρώπου</small></div></div>
    <div class="lesson opt"><span class="dot">+</span><div class="l-main"><b>Rechtschreibung der i-Laute</b><small>ι, η, υ, ει, οι</small></div></div>
  </div>
</main>
${tabbar('Bereiche')}`,
  },

  // ───────────────────────── 09 Voraussetzungs-Hinweis
  {
    id: '09-voraussetzung-hinweis',
    title: 'Hinweis: Voraussetzung fehlt',
    html: () => `${status}
${top('Grammatik', '2 von 7 Lektionen', { back: true })}
<main class="scroll pad dimmed">
  <div class="lessons">
    <div class="lesson done"><span class="dot">${icon('check')}</span><div class="l-main"><b>1 · Artikel &amp; Genus</b></div></div>
    <div class="lesson done"><span class="dot">${icon('check')}</span><div class="l-main"><b>2 · Gegenwart &amp; Verneinung</b></div></div>
    <div class="lesson current"><span class="dot">3</span><div class="l-main"><b>3 · Akkusativ &amp; kurze Pronomen</b></div></div>
    <div class="lesson"><span class="dot">4</span><div class="l-main"><b>4 · να + Verb</b></div></div>
    <div class="lesson missing"><span class="dot">5</span><div class="l-main"><b>5 · Zukunft &amp; Aspekt</b></div></div>
  </div>
</main>
<div class="backdrop"></div>
<section class="modal">
  <div class="modal-icon">${icon('alert')}</div>
  <h2>Für „Zukunft &amp; Aspekt“ brauchst du zuerst:</h2>
  <ul class="prereq">
    <li class="ok">${icon('check')}<span><b>Gegenwart &amp; Verneinung</b><small>Grammatik 2</small></span></li>
    <li><span class="pi">${areaIcon.gram}</span><span><b>να + Verb</b><small>Grammatik 4</small></span><a class="jump">Dorthin ${icon('arrow')}</a></li>
    <li><span class="pi">${areaIcon.words}</span><span><b>Wortschatz Stufe 4</b><small>Wortschatz · gerade bei Stufe 3</small></span><a class="jump">Dorthin ${icon('arrow')}</a></li>
  </ul>
  <button class="btn primary big">Kurztest: Kann ich das schon?</button>
  <button class="btn ghost">Trotzdem starten</button>
</section>`,
  },

  // ───────────────────────── 10 Grammatik-Lektion
  {
    id: '10-grammatik-lektion',
    title: 'Grammatik-Lektion mit Farbtabelle',
    html: () => `${status}
${top('Akkusativ', 'Grammatik 3 · Erklärung (1 von 3)', { close: true })}
${progress(33)}
<main class="scroll pad">
  <section class="card">
    <p class="lead">Wenn jemand oder etwas <b>Ziel</b> der Handlung ist, ändert sich der Artikel – wie im Deutschen <i>der → den</i>.</p>
    <table class="gtable">
      <tr><th></th><th>wer?</th><th>wen/was?</th></tr>
      <tr><td>${g('m', '■')}</td><td>${g('m', 'ο')} φίλος</td><td>${g('m', 'τον')} φίλο</td></tr>
      <tr><td>${g('f', '●')}</td><td>${g('f', 'η')} μαμά</td><td>${g('f', 'την')} μαμά</td></tr>
      <tr><td>${g('n', '▲')}</td><td>${g('n', 'το')} σπίτι</td><td>${g('n', 'το')} σπίτι</td></tr>
    </table>
    <p class="small">Nur der Artikel ist farbig – darauf kommt es an. Beim maskulinen Nomen fällt außerdem das <b>-ς</b> weg.</p>
  </section>
  <section class="card example">
    <div class="eyebrow">Beispiel</div>
    <div class="gr-sentence"><span class="w">Βλέπω</span> ${g('m', 'τον')} <span class="w">φίλο</span> <span class="w">μου</span>.</div>
    <div class="de-sentence">Ich sehe meinen Freund.</div>
    <button class="btn secondary">${icon('speaker')} Anhören</button>
  </section>
  <a class="ilink block">${icon('link')} Nochmal: Genus &amp; Farben · Grammatik 1</a>
</main>
<footer class="actions"><button class="btn primary big">Weiter zum Hör-Check ${icon('arrow')}</button></footer>`,
  },

  // ───────────────────────── 11 Hör-Check Aspekt
  {
    id: '11-hoer-check',
    title: 'Hör-Check: einmal oder andauernd?',
    html: () => `${status}
${top('Hör-Check', 'Grammatik 5 · Aspekt · 4 von 8', { close: true })}
${progress(50)}
<main class="scroll pad">
  <section class="card center">
    <div class="q">Einmal – oder regelmäßig?</div>
    <button class="btn round audio xl">${icon('play')}</button>
    <div class="gr-sentence"><span class="w">Θέλω</span> <span class="w">να</span> <span class="w hl">γράφω</span> <span class="w">κάθε</span> <span class="w">μέρα</span>.</div>
  </section>
  <div class="choices">
    <button class="choice">
      <svg class="aspect" viewBox="0 0 120 24"><line x1="4" y1="12" x2="116" y2="12" class="axis"/><circle cx="60" cy="12" r="7" class="pt"/></svg>
      <b>Einmal</b><small>abgeschlossen</small>
    </button>
    <button class="choice correct">
      <svg class="aspect" viewBox="0 0 120 24"><line x1="4" y1="12" x2="116" y2="12" class="axis"/><line x1="20" y1="12" x2="100" y2="12" class="ln"/></svg>
      <b>Regelmäßig</b><small>andauernd / immer wieder</small>
    </button>
  </div>
  <section class="feedback good">
    <b>${icon('check')} Richtig!</b>
    <p><span class="hl">γράφω</span> ist die Linien-Form. Für „einmal“ hieße es <b>να γράψω</b>.</p>
  </section>
</main>
<footer class="actions"><button class="btn primary big">Weiter ${icon('arrow')}</button></footer>`,
  },

  // ───────────────────────── 12 Laute unterscheiden
  {
    id: '12-laute-unterscheiden',
    title: 'Laute unterscheiden',
    html: () => `${status}
${top('Laute unterscheiden', 'Betonung · Stimme 7 von 24', { close: true })}
${progress(60, '12 / 20')}
<main class="scroll pad">
  <div class="setchips"><span class="chip on">Betonung</span><span class="chip">γ / χ</span><span class="chip">δ / θ</span><span class="chip">Geschrieben vs. gesprochen</span><span class="chip">So klingt's im Norden</span></div>
  <section class="card center">
    <div class="q">Welches Wort hörst du?</div>
    <button class="btn round audio xl">${icon('play')}</button>
    <div class="voice">${icon('users')} jedes Mal eine andere Stimme</div>
  </section>
  <div class="choices">
    <button class="choice wrong"><span class="pair">${st('πό')}τε</span><small>wann?</small></button>
    <button class="choice correct"><span class="pair">πο${st('τέ')}</span><small>nie</small></button>
  </div>
  <section class="feedback bad">
    <b>Knapp daneben.</b>
    <p>Die Betonung lag am Ende: πο<b>ΤΕ</b>. Hör beide nochmal im Vergleich:</p>
    <div class="row-btns"><button class="btn secondary sm">${icon('speaker')} πότε</button><button class="btn secondary sm">${icon('speaker')} ποτέ</button></div>
  </section>
</main>
<footer class="actions"><button class="btn primary big">Weiter ${icon('arrow')}</button></footer>`,
  },

  // ───────────────────────── 13 Nachsprechen
  {
    id: '13-nachsprechen',
    title: 'Nachsprechen mit Satzmelodie',
    html: () => `${status}
${top('Nachsprechen', 'Frage an der Melodie erkennen', { close: true })}
<main class="scroll pad">
  <section class="card center">
    <div class="gr-sentence lg"><span class="w">Θέλεις</span> <span class="w">καφ${st('έ')}</span>;</div>
    <div class="de-sentence">Willst du Kaffee?</div>
    <div class="speed"><span>${icon('slow')} langsam</span><span class="on">normal</span></div>
  </section>
  <section class="card pitch-card">
    <div class="eyebrow">Satzmelodie</div>
    <svg class="pitch" viewBox="0 0 320 130">
      <line x1="0" y1="110" x2="320" y2="110" class="axis"/>
      <polyline class="p-orig" points="10,78 40,72 70,70 100,74 130,80 160,84 190,82 220,70 250,48 280,30 305,26"/>
      <polyline class="p-you" points="10,82 40,76 70,74 100,78 130,82 160,86 190,86 220,80 250,66 280,56 305,54"/>
      <text x="14" y="126" class="pl">θέ – λεις</text><text x="230" y="126" class="pl">κα – φέ;</text>
    </svg>
    <div class="legend"><span class="lg-o">Original</span><span class="lg-y">Du</span></div>
    <div class="tip">${icon('info')} Bei der Frage steigt die Melodie am Ende stärker an. Versuch's nochmal etwas höher!</div>
  </section>
</main>
<footer class="actions shadow">
  <button class="btn round audio">${icon('play')}</button>
  <button class="btn round mic xl">${icon('mic')}</button>
  <button class="btn round audio alt">${icon('play')}</button>
</footer>`,
  },

  // ───────────────────────── 14 Zuhören
  {
    id: '14-zuhoeren',
    title: 'Zuhören: externe Empfehlungen',
    html: () => `${status}
${top('Zuhören', 'Empfehlungen anderer Anbieter', { back: false })}
<main class="scroll pad">
  <div class="note">${icon('info')} Diese Podcasts und Videos sind von anderen Anbietern und werden nur verlinkt. Sie öffnen sich in der jeweiligen App.</div>
  <h3 class="sec">Passt zu deinem Stand</h3>
  <div class="media">
    <a class="media-item"><span class="thumb t1">${icon('headphones')}</span><span class="m-main"><b>Super Easy Greek</b><small>Podcast · kurze Monologe für Anfänger · ~17 min</small><span class="tags"><span class="chip ok">passt jetzt</span><span class="chip">Transkript</span></span></span>${icon('ext', 'chev')}</a>
    <a class="media-item"><span class="thumb t2">${icon('headphones')}</span><span class="m-main"><b>Learn Greek with Dimitra</b><small>Podcast · A1–A2 · Hörverstehen</small><span class="tags"><span class="chip ok">passt jetzt</span></span></span>${icon('ext', 'chev')}</a>
  </div>
  <h3 class="sec">Bald</h3>
  <div class="media">
    <a class="media-item later"><span class="thumb t3">${icon('play')}</span><span class="m-main"><b>News in Easy Greek</b><small>Podcast · einfache Nachrichten</small><span class="tags"><span class="chip">ab ca. 500 Wörtern</span></span></span>${icon('ext', 'chev')}</a>
    <a class="media-item later"><span class="thumb t4">${icon('play')}</span><span class="m-main"><b>Easy Greek</b><small>YouTube · Straßeninterviews mit echten Leuten</small><span class="tags"><span class="chip">ab ca. 800 Wörtern</span><span class="chip">griech. Untertitel</span></span></span>${icon('ext', 'chev')}</a>
  </div>
</main>
${tabbar('Zuhören')}`,
  },

  // ───────────────────────── 15 Fortschritt & Einstellungen
  {
    id: '15-fortschritt',
    title: 'Fortschritt, Einstellungen, Backup',
    html: () => {
      const days = [['Mo', 19], ['Di', 21], ['Mi', 18], ['Do', 22], ['Fr', 20], ['Sa', 17], ['So', 20]];
      return `${status}
${top('Fortschritt', '', { back: false })}
<main class="scroll pad">
  <section class="card stats3">
    <div><b>264</b><small>Wörter</small></div>
    <div><b>91 %</b><small>behalten</small></div>
    <div><b>2</b><small>Grammatik</small></div>
  </section>
  <section class="card">
    <div class="eyebrow">Vorschau: Lernzeit der nächsten 7 Tage</div>
    <div class="bars">${days.map(([d, m]) => `<div class="b"><i style="height:${m * 3.4}px"></i><small>${d}</small></div>`).join('')}</div>
    <small class="muted-t">gleichmäßig verteilt · ca. 20 min pro Tag</small>
  </section>
  <section class="card settings">
    <div class="set"><div><b>Zeitbudget pro Tag</b><small>bestimmt, wie viel Neues kommt</small></div><span class="val">20 min</span></div>
    <div class="slider"><i style="width:40%"></i><b style="left:40%"></b></div>
    <div class="set"><div><b>Merk-Ziel</b><small>niedriger = weniger Wiederholungen</small></div><span class="val">90 %</span></div>
    <div class="slider"><i style="width:66%"></i><b style="left:66%"></b></div>
    <a class="ilink">${icon('alert')} 6 Problemwörter ansehen</a>
  </section>
  <section class="card backup">
    <div class="set"><div><b>Backup</b><small>letztes Backup vor 12 Tagen</small></div></div>
    <div class="row-btns"><button class="btn secondary">${icon('download')} Exportieren</button><button class="btn secondary">${icon('upload')} Importieren</button></div>
  </section>
</main>
${tabbar('Fortschritt')}`;
    },
  },

  // ───────────────────────── 16 Mit der Familie sprechen
  {
    id: '16-familie',
    title: 'Mit der Familie sprechen',
    html: () => `${status}
${top('Mit der Familie sprechen', 'Situationen & Aufnahmen deines Partners', { back: true })}
<main class="scroll pad">
  <section class="card partner">
    <div class="eyebrow">${icon('mic')} Aufnahmen deines Partners</div>
    <p><b>24 Sätze</b> eingesprochen · werden statt der KI-Stimme verwendet</p>
    <button class="btn secondary">Aufnahme-Modus für deinen Partner öffnen</button>
  </section>
  <h3 class="sec">Situationen zum Nachspielen</h3>
  <div class="lessons">
    <div class="lesson done"><span class="dot">${icon('check')}</span><div class="l-main"><b>Begrüßung bei den Schwiegereltern</b><small>Τι κάνετε; · Καλώς σας βρήκα!</small></div></div>
    <div class="lesson current"><span class="dot">2</span><div class="l-main"><b>Beim Essen</b><small>Είναι πολύ νόστιμο! · Λίγο ακόμα;</small><span class="badge rec">Empfohlen</span></div></div>
    <div class="lesson"><span class="dot">3</span><div class="l-main"><b>Telefonieren</b><small>Με ακούς; · Θα σε πάρω αργότερα.</small></div></div>
    <div class="lesson"><span class="dot">4</span><div class="l-main"><b>Feste &amp; Glückwünsche</b><small>Χρόνια πολλά! · Καλή χρονιά!</small></div></div>
  </div>
  <section class="card task">
    <div class="eyebrow">Aufgabe für heute</div>
    <p>Frag deinen Partner beim Abendessen: <b class="gr">Τι θα κάνουμε αύριο;</b> <span class="muted-t">(Was machen wir morgen?)</span></p>
  </section>
</main>
${tabbar('Bereiche')}`,
  },
];
