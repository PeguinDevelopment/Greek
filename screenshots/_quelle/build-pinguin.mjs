// Erzeugt die Pinguin-Versionen (Übersicht) und Beispiel-Bildschirme mit dem Pinguin im Design von Variante 1.
// Aufruf: node screenshots/_quelle/build-pinguin.mjs
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { screens, status, icon } from './screens.mjs';
import { variants } from './variants.mjs';
import { penguin, versions } from './pinguin.mjs';

const NAME = 'Pipo'; // Platzhalter-Name
const here = dirname(fileURLToPath(import.meta.url));
const outRoot = join(here, '..', 'pinguin');
const base = readFileSync(join(here, 'base.css'), 'utf8');
const v1 = variants.find((v) => v.dir === 'v1');
const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync);

const pengCss = `
.peng svg{width:100%;height:100%;display:block}
.welcome{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 28px;text-align:center;gap:14px}
.welcome .peng{width:210px;height:210px;margin-top:10px}
.bubble{position:relative;background:var(--surface);border:1px solid #E6E8EE;border-radius:18px;padding:12px 16px;box-shadow:0 4px 18px rgba(16,24,40,.07);font-size:15px;line-height:1.45}
.bubble::after{content:'';position:absolute;width:14px;height:14px;background:var(--surface);border:1px solid #E6E8EE;border-top:none;border-left:none;transform:rotate(45deg)}
.welcome .bubble::after{left:50%;bottom:-8px;margin-left:-7px}
.welcome h1{font-size:28px;letter-spacing:-.02em}
.welcome p{color:var(--muted);font-size:15px;max-width:300px}
.pagedots{display:flex;gap:6px;margin-top:6px}.pagedots i{width:8px;height:8px;border-radius:9px;background:var(--track)}.pagedots i.on{width:22px;background:var(--accent)}
.welcome-actions{flex:none;padding:12px 20px 30px;display:flex;flex-direction:column;gap:6px}
.hello.with-peng{display:flex;align-items:flex-end;justify-content:space-between;gap:8px}
.hello.with-peng .peng{width:56px;height:56px;flex:none;margin-bottom:2px}
.hello .mini-bubble{position:relative;font-size:12.5px;background:var(--surface);border:1px solid #E6E8EE;border-radius:14px;padding:7px 10px;margin-bottom:20px;color:var(--text);max-width:150px;line-height:1.35}
.hello .mini-bubble::after{content:'';position:absolute;right:-6px;bottom:12px;width:10px;height:10px;background:var(--surface);border:1px solid #E6E8EE;border-left:none;border-bottom:none;transform:rotate(45deg)}
.hello .peng-wrap{display:flex;align-items:flex-end;gap:4px}
.feedback.with-peng{display:flex;gap:12px;align-items:center}
.feedback.with-peng .peng{width:66px;height:66px;flex:none}
.peng-tip{display:flex;gap:10px;align-items:flex-end;margin-top:4px}
.peng-tip .peng{width:64px;height:64px;flex:none}
.peng-tip .bubble{font-size:14px;margin-bottom:10px}
.peng-tip .bubble::after{left:-8px;bottom:14px;border:1px solid #E6E8EE;border-top:none;border-right:none}
.peng-tip .bubble b{color:var(--accent-strong)}
`;

const page = (title, body) => `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>${title}</title>
<style>${base}\n${v1.css}\n${pengCss}</style></head><body><div class="app">${body}</div></body></html>`;

const shoot = (htmlFile, png, w = 390, h = 844) =>
  execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
    `--user-data-dir=${join(tmpdir(), 'griechisch-mockups-chrome')}`, `--window-size=${w},${h}`, '--force-device-scale-factor=2',
    `--screenshot=${png}`, pathToFileURL(htmlFile).href], { stdio: 'ignore' });

const find = (id) => screens.find((s) => s.id === id).html();

const contextScreens = (pv) => {
  const big = `<div class="peng">${penguin(pv.o)}</div>`;
  const calm = `<div class="peng">${penguin({ ...pv.o, wave: false })}</div>`;
  const happy = `<div class="peng">${penguin({ ...pv.o, wave: false, happy: true })}</div>`;
  return [
    {
      id: '00-willkommen',
      html: `${status}
<main class="welcome">
  <div class="bubble"><b>Γεια σου!</b> Ich bin ${NAME}.</div>
  ${big}
  <h1>Willkommen!</h1>
  <p>Ich zeige dir kurz, wie die App funktioniert – und schau ab und zu bei deinen Lektionen vorbei.</p>
  <div class="pagedots"><i class="on"></i><i></i><i></i><i></i></div>
</main>
<footer class="welcome-actions"><button class="btn primary big">Los geht's ${icon('arrow')}</button><button class="btn ghost">Überspringen</button></footer>`,
    },
    {
      id: '01-start',
      html: find('01-start').replace(/<div class="hello">[\s\S]*?<\/div>\s*<\/div>/,
        `<div class="hello with-peng"><div><div class="hello-gr">Καλημέρα!</div><div class="hello-de">Schön, dass du da bist · Tag 23</div></div>
         ${big}</div>`),
    },
    {
      id: '10-grammatik-tipp',
      html: find('10-grammatik-lektion').replace(/<a class="ilink block">[\s\S]*?<\/a>/,
        `<div class="peng-tip">${calm}<div class="bubble"><b>Tipp:</b> Das kennst du schon aus dem Deutschen: <i>der → den</i>. Nur der Artikel wechselt!</div></div>`),
    },
    {
      id: '11-hoer-check-lob',
      html: find('11-hoer-check').replace(/<section class="feedback good">[\s\S]*?<\/section>/,
        `<section class="feedback good with-peng">${happy}<div><b>${icon('check')} Richtig!</b><p><span class="hl">γράφω</span> ist die Linien-Form. Für „einmal“ hieße es <b>να γράψω</b>.</p></div></section>`),
    },
  ];
};

const htmlDir = join(here, 'html', 'pinguin');
mkdirSync(htmlDir, { recursive: true });
mkdirSync(outRoot, { recursive: true });

// 1) Übersicht der 5 Versionen: groß, in verschiedenen Stimmungen und klein (Lesbarkeit als Icon)
const cells = versions.map((pv) => `
  <div class="col">
    <div class="big">${penguin(pv.o)}</div>
    <h2>${pv.name}</h2><p>${pv.desc}</p>
    <div class="moods">
      <div><div class="m">${penguin({ ...pv.o, wave: false })}</div><small>ruhig</small></div>
      <div><div class="m">${penguin({ ...pv.o, wave: false, happy: true })}</div><small>freut sich</small></div>
      <div><div class="m">${penguin({ ...pv.o, wave: false, book: true })}</div><small>mit Buch</small></div>
    </div>
    <div class="tiny"><div class="t48">${penguin({ ...pv.o, wave: false })}</div><div class="t28">${penguin({ ...pv.o, wave: false })}</div><small>klein</small></div>
  </div>`).join('');
const sheet = join(htmlDir, '00-versionen.html');
writeFileSync(sheet, `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><style>
body{margin:0;width:1500px;height:600px;font-family:"Segoe UI",sans-serif;background:#F5F6F8;color:#14161A}
h1{font-size:26px;margin:0;padding:26px 36px 4px}.sub{color:#6B7280;padding:0 36px 14px;margin:0}
.row{display:grid;grid-template-columns:repeat(5,1fr);gap:16px;padding:0 28px}
.col{background:#fff;border:1px solid #E9EBEF;border-radius:20px;padding:18px 14px;text-align:center}
.big{width:200px;height:200px;margin:0 auto}.big svg,.m svg,.t48 svg,.t28 svg{width:100%;height:100%;display:block}
h2{font-size:17px;margin:8px 0 2px}p{margin:0 0 12px;color:#6B7280;font-size:13.5px}
.moods{display:flex;justify-content:center;gap:8px;border-top:1px solid #EEF0F3;padding-top:12px}.m{width:72px;height:72px}
small{display:block;color:#6B7280;font-size:11.5px}
.tiny{display:flex;align-items:flex-end;justify-content:center;gap:10px;margin-top:12px;border-top:1px solid #EEF0F3;padding-top:12px}.t48{width:48px;height:48px}.t28{width:28px;height:28px}
</style></head><body><h1>Pinguin – 5 Versionen</h1><p class="sub">Platzhalter-Name „${NAME}“ · Stil angelehnt an die Feenwald-Tiere · Farben passend zu Variante 1</p><div class="row">${cells}</div></body></html>`);
shoot(sheet, join(outRoot, '00-versionen.png'), 1500, 600);
console.log('✓ 00-versionen');

// 2) Jede Version im Einsatz
for (const pv of versions) {
  const dir = join(outRoot, pv.id);
  mkdirSync(dir, { recursive: true });
  for (const s of contextScreens(pv)) {
    const f = join(htmlDir, `${pv.id}-${s.id}.html`);
    writeFileSync(f, page(`${pv.name} – ${s.id}`, s.html));
    shoot(f, join(dir, `${s.id}.png`));
    console.log('✓', pv.id, s.id);
  }
}
