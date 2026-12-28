// Vier Design-Varianten. Gleiche Inhalte, unterschiedliche Farben, Schriften, Formen und teils Layout.

export const variants = [
  {
    id: 'variante-a-klar', dir: 'v1',
    name: 'A · Klar',
    desc: 'Hell, ruhig, viel Weißraum. Indigo als Akzent, dezente Karten mit feinem Rand.',
    css: `
:root{
  --font:"Segoe UI",system-ui,sans-serif; --font-head:"Segoe UI",system-ui,sans-serif; --font-gr:"Segoe UI",system-ui,sans-serif;
  --bg:#F5F6F8; --surface:#FFFFFF; --surface2:#EFF1F4; --text:#14161A; --muted:#6B7280; --line:#E2E5EA; --track:#E6E9EE;
  --accent:#4F46E5; --accent-ink:#fff; --accent-soft:#ECEBFF; --accent-strong:#4338CA; --link:#4F46E5;
  --ok:#16A34A; --warn:#D97706; --bad:#DC2626; --mic:#E11D48; --stress:#4F46E5; --wave:#C9CCF4;
  --m:#0284C7; --f:#DB2777; --n:#059669; --new-bg:#FEF3C7; --new-ink:#92400E;
  --asp-point:#4F46E5; --asp-line:#4F46E5;
  --c1:#4F46E5; --c1-bg:#ECEBFF; --c2:#0284C7; --c2-bg:#E0F2FE; --c3:#9333EA; --c3-bg:#F3E8FF;
  --c4:#0D9488; --c4-bg:#CCFBF1; --c5:#E11D48; --c5-bg:#FFE4E6; --c6:#D97706; --c6-bg:#FEF3C7;
  --r-card:16px; --r-btn:12px; --r-icon:10px; --r-dot:50%; --r-sheet:22px;
  --shadow:0 1px 2px rgba(16,24,40,.05); --card-border:1px solid #E9EBEF; --btn-shadow:none; --btn-border:none; --chip-border:none;
  --footer-line:1px solid #E6E8EC; --tab-bg:#FFFFFF; --backdrop:rgba(15,18,25,.38);
}`,
  },
  {
    id: 'variante-b-warm', dir: 'v2',
    name: 'B · Warm',
    desc: 'Papierfarben, Serifen-Überschriften, Terrakotta. Lektionen als Zeitstrahl mit Linie.',
    css: `
:root{
  --font:"Segoe UI",system-ui,sans-serif; --font-head:Georgia,"Times New Roman",serif; --font-gr:Georgia,"Times New Roman",serif;
  --bg:#FAF5EC; --surface:#FFFDF8; --surface2:#F2EADC; --text:#2B2118; --muted:#7D6F60; --line:#E3D7C4; --track:#EADFCD;
  --accent:#C2410C; --accent-ink:#fff; --accent-soft:#FBE4D5; --accent-strong:#9A3412; --link:#B45309;
  --ok:#4D7C0F; --warn:#B45309; --bad:#B91C1C; --mic:#BE185D; --stress:#C2410C; --wave:#E8C3AB;
  --m:#1D4ED8; --f:#BE123C; --n:#0F766E; --new-bg:#FDE68A; --new-ink:#78350F;
  --asp-point:#C2410C; --asp-line:#C2410C;
  --c1:#C2410C; --c1-bg:#FBE4D5; --c2:#0F766E; --c2-bg:#D5EFEA; --c3:#7C3AED; --c3-bg:#EDE4FB;
  --c4:#1D4ED8; --c4-bg:#DDE7FB; --c5:#BE185D; --c5-bg:#F9DDE8; --c6:#A16207; --c6-bg:#F6E9C6;
  --r-card:20px; --r-btn:99px; --r-icon:14px; --r-dot:50%; --r-sheet:28px;
  --shadow:0 2px 12px rgba(90,60,30,.07); --card-border:none; --btn-shadow:0 4px 14px rgba(194,65,12,.25); --btn-border:none; --chip-border:none;
  --footer-line:1px solid #EBE1D1; --tab-bg:#FFFDF8; --backdrop:rgba(43,33,24,.4);
}
.tb-title,.hero-title,.q,.de-prompt{font-weight:700}
.hello-gr{font-style:italic;font-weight:600}
/* Lektionen als Zeitstrahl */
.lessons{gap:4px;padding-left:2px}
.lessons::before{content:'';position:absolute;left:18px;top:14px;bottom:14px;width:3px;background:var(--line);border-radius:3px}
.lesson{background:transparent;box-shadow:none;border:none;padding:10px 4px}
.lesson .dot{width:36px;height:36px;position:relative;z-index:1;box-shadow:0 0 0 5px var(--bg)}
.lesson.current{outline:none;background:var(--surface);box-shadow:var(--shadow)}
.lesson.opt{border:none}
.lessons.deep::before{background:repeating-linear-gradient(to bottom,var(--line) 0 6px,transparent 6px 12px)}
`,
  },
  {
    id: 'variante-c-dunkel', dir: 'v3',
    name: 'C · Dunkel',
    desc: 'Dunkler Modus, kontrastreich, Türkis als Akzent. Schwebende Navigationsleiste, kompakte Listen.',
    css: `
:root{
  --font:"Segoe UI",system-ui,sans-serif; --font-head:"Segoe UI",system-ui,sans-serif; --font-gr:"Segoe UI",system-ui,sans-serif;
  --bg:#0E1013; --surface:#171A20; --surface2:#21252D; --text:#ECEFF4; --muted:#949BA7; --line:#2E333D; --track:#2A2F38;
  --accent:#2DD4BF; --accent-ink:#062421; --accent-soft:rgba(45,212,191,.14); --accent-strong:#5EEAD4; --link:#5EEAD4;
  --ok:#4ADE80; --warn:#FBBF24; --bad:#F87171; --mic:#FB7185; --stress:#FDE047; --wave:#2F6E67;
  --m:#60A5FA; --f:#F472B6; --n:#A3E635; --new-bg:rgba(253,224,71,.16); --new-ink:#FDE047;
  --asp-point:#FDE047; --asp-line:#2DD4BF;
  --c1:#5EEAD4; --c1-bg:rgba(45,212,191,.14); --c2:#60A5FA; --c2-bg:rgba(96,165,250,.14); --c3:#C084FC; --c3-bg:rgba(192,132,252,.14);
  --c4:#FDE047; --c4-bg:rgba(253,224,71,.12); --c5:#FB7185; --c5-bg:rgba(251,113,133,.14); --c6:#FDBA74; --c6-bg:rgba(253,186,116,.13);
  --r-card:14px; --r-btn:12px; --r-icon:10px; --r-dot:10px; --r-sheet:20px;
  --shadow:none; --card-border:1px solid #232831; --btn-shadow:0 0 24px rgba(45,212,191,.25); --btn-border:1px solid #2E333D; --chip-border:none;
  --footer-line:none; --tab-bg:#1B1F26; --backdrop:rgba(0,0,0,.6);
}
.tabbar{margin:0 14px 20px;border-radius:22px;padding:6px;border:1px solid #2A2F38}
.tab.on{background:rgba(45,212,191,.12)}
.actions{background:transparent}
/* Bereiche als Liste statt Kacheln */
.areas{grid-template-columns:1fr;gap:0;background:var(--surface);border:1px solid #232831;border-radius:14px;overflow:hidden}
.area{flex-direction:row;align-items:center;border:none;border-radius:0;border-bottom:1px solid #232831;padding:4px 14px;gap:12px}
.tabbar{margin-bottom:14px}
.area b{flex:1;font-size:13.5px}
.area .ai{width:30px;height:30px}
.hero{padding:14px 16px}
/* Kompakte Lektionsliste */
.lessons{gap:0;background:var(--surface);border:1px solid #232831;border-radius:14px;overflow:hidden}
.lesson{border:none;border-radius:0;border-bottom:1px solid #232831;box-shadow:none}
.lesson.current{outline:none;background:rgba(45,212,191,.07);box-shadow:inset 3px 0 0 var(--accent)}
.lesson.opt{border:none}
.lesson.done .dot{color:#062421}
.thumb{color:#0E1013}
`,
  },
  {
    id: 'variante-d-kraeftig', dir: 'v4',
    name: 'D · Kräftig',
    desc: 'Kräftige Farben, dicke Konturen, harte Schatten. Verspielt, aber ohne Maskottchen. Lektionen als Kachelraster.',
    css: `
:root{
  --font:"Segoe UI",system-ui,sans-serif; --font-head:"Segoe UI",system-ui,sans-serif; --font-gr:"Segoe UI",system-ui,sans-serif;
  --bg:#FFF8DC; --surface:#FFFFFF; --surface2:#FFEFB0; --text:#111111; --muted:#4D4D4D; --line:#111111; --track:#EADFB8;
  --accent:#FFC800; --accent-ink:#111; --accent-soft:#FFEB8A; --accent-strong:#111; --link:#0047FF;
  --ok:#0A8F4A; --warn:#E05A00; --bad:#E0002A; --mic:#FF3B6B; --stress:#0047FF; --wave:#111;
  --m:#0047FF; --f:#E0007A; --n:#0A8F4A; --new-bg:#FF3B6B; --new-ink:#fff;
  --asp-point:#FF3B6B; --asp-line:#0047FF;
  --c1:#111; --c1-bg:#FFC800; --c2:#fff; --c2-bg:#0047FF; --c3:#fff; --c3-bg:#E0007A;
  --c4:#111; --c4-bg:#7CF2B0; --c5:#fff; --c5-bg:#FF3B6B; --c6:#111; --c6-bg:#B9A7FF;
  --r-card:14px; --r-btn:12px; --r-icon:10px; --r-dot:10px; --r-sheet:20px;
  --shadow:4px 4px 0 #111; --card-border:2.5px solid #111; --btn-shadow:3px 3px 0 #111; --btn-border:2.5px solid #111; --chip-border:2px solid #111;
  --footer-line:2.5px solid #111; --tab-bg:#FFFFFF; --backdrop:rgba(17,17,17,.5);
}
.tb-title,.hello-gr,.hero-title,.q,.sec,.de-prompt{font-weight:900;letter-spacing:-.02em}
.hello-gr{font-size:28px}
.hero-list{font-size:13px}.hero-list em{font-size:12px}
.area{padding:9px 9px}.area .ai{width:30px;height:30px}
.reco-item{padding:7px 12px}
.hero .btn.big{padding:9px}.hero-list{margin:6px 0 10px}.app>.scroll .sec{margin:10px 2px 7px}.hello{padding-bottom:6px}
.btn.primary{border:2.5px solid #111}
.btn.round{border:2.5px solid #111}
.btn.round.xl{background:#FFC800;color:#111;box-shadow:4px 4px 0 #111}
.btn.mic.xl{background:#FF3B6B;color:#fff}
.btn.mic.recording{box-shadow:4px 4px 0 #111}
.iconbtn{border:2.5px solid #111;background:#fff}
.progress .bar{border:2px solid #111;height:12px}
.hero{background:#FFC800}
.hero .ring span{background:#FFC800}
.hero-list em{color:#333}
.ai{border:2px solid #111}
.tab.on{color:#111}
.tab.on .ic{background:#FFC800;border:2px solid #111;border-radius:10px;padding:2px;width:30px;height:26px}
.choice{border:2.5px solid #111;box-shadow:4px 4px 0 #111}
.choice.correct{background:#7CF2B0;border-color:#111}
.choice.wrong{background:#FFC2CF;border-color:#111}
.feedback{border:2.5px solid #111}
.lesson.current{outline:none;background:#FFC800}
.lesson.current .dot{background:#111;color:#FFC800}
.lesson .dot{border:2px solid #111}
.lesson.done .dot{background:#0A8F4A}
/* Lektionen als Kachelraster */
.lessons{grid-template-columns:1fr 1fr}
.lesson{flex-direction:column;gap:8px}
.lesson.current,.lesson.side{grid-column:span 2;flex-direction:row}
.gtable td{border:2px solid #111;border-width:2px 0}
.gtable td:first-child{border-left-width:2px}.gtable td:last-child{border-right-width:2px}
.modal,.sheet{box-shadow:6px 6px 0 #111}
.w.new{border:2px solid #111}
.thumb{border:2.5px solid #111;color:#111}
.t1{background:#7CF2B0}.t2{background:#FFC800}.t3{background:#B9A7FF}.t4{background:#FF3B6B;color:#fff}
`,
  },
];
