// Der Pinguin der Griechisch-App. Stil angelehnt an die Babytiere aus dem Feenwald-Projekt
// (runde Formen, große glänzende Augen, Bäckchen, feine halbtransparente Kontur), Farben passend zu Variante 1.

const INK = '#2f3147';
const OL = 'stroke="rgba(47,49,71,.22)" stroke-width="1.6"';
const ORANGE = '#F6A04D';

const eyes = (y = 52, dx = 10, r = 4) =>
  [50 - dx, 50 + dx].map((x) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x + 1.4}" cy="${y - 1.5}" r="${r * 0.36}" fill="#fff"/><circle cx="${x - 1.2}" cy="${y + 1.4}" r="${r * 0.16}" fill="#fff" opacity=".8"/>`
  ).join('');
const happyEyes = (y = 52, dx = 10) =>
  [50 - dx, 50 + dx].map((x) => `<path d="M${x - 4} ${y + 1} q4 -5 8 0" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`).join('');
const blush = (y = 60, dx = 18) =>
  `<ellipse cx="${50 - dx}" cy="${y}" rx="4.8" ry="2.8" fill="#ff8fa3" opacity=".38"/><ellipse cx="${50 + dx}" cy="${y}" rx="4.8" ry="2.8" fill="#ff8fa3" opacity=".38"/>`;
const beak = (y = 57) => `<path d="M45.6 ${y} Q50 ${y - 1.8} 54.4 ${y} Q50 ${y + 5.6} 45.6 ${y} Z" fill="${ORANGE}"/>`;

// Zubehör
const ACC = {
  none: () => ({ back: '', front: '' }),
  scarf: (c) => ({
    back: '',
    front: `<path d="M26 67 Q50 79 74 67 L74.5 73.5 Q50 86 25.5 73.5 Z" fill="${c}" ${OL}/>
      <path d="M33 70.6 l-1.2 6 M41 73.4 l-.8 6.2 M50 74.6 v6.3 M59 73.4 l.8 6.2 M67 70.6 l1.2 6" stroke="#fff" stroke-opacity=".55" stroke-width="2.2"/>
      <path d="M60 75 L66 76 L68 91 Q64.5 93 61 91 Z" fill="${c}" ${OL}/>
      <path d="M61.8 86 h5.4 M61.4 82 h5.2" stroke="#fff" stroke-opacity=".55" stroke-width="1.8"/>`,
  }),
  headphones: (c) => ({
    back: '',
    front: `<path d="M23 50 Q22 18 50 18 Q78 18 77 50" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <rect x="15.5" y="42" width="11" height="18" rx="5.5" fill="${c}" ${OL}/><rect x="73.5" y="42" width="11" height="18" rx="5.5" fill="${c}" ${OL}/>
      <rect x="18.5" y="46" width="5" height="10" rx="2.5" fill="#fff" opacity=".35"/><rect x="76.5" y="46" width="5" height="10" rx="2.5" fill="#fff" opacity=".35"/>`,
  }),
  olive: () => {
    const leaves = [];
    const n = 9;
    for (let i = 0; i < n; i++) {
      const t = Math.PI * (0.12 + (0.76 * i) / (n - 1));
      const x = 50 - 25 * Math.cos(t), y = 40 - 17 * Math.sin(t);
      const rot = (t * 180) / Math.PI - 90 + (i % 2 ? 35 : -35);
      leaves.push(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="3.2" ry="6.4" transform="rotate(${rot.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${i % 3 === 1 ? '#97b35c' : '#7c9a46'}" ${OL}/>`);
    }
    return { back: '', front: `<path d="M25.5 36 Q50 15 74.5 36" stroke="#6b8a3a" stroke-width="1.6" fill="none"/>${leaves.join('')}<ellipse cx="64.5" cy="27.5" rx="2.2" ry="2.8" fill="#5b6e34"/><circle cx="64" cy="26.6" r=".7" fill="#fff" opacity=".6"/>` };
  },
  glasses: (c) => ({
    back: '',
    front: `<circle cx="40" cy="52" r="7.4" fill="#fff" fill-opacity=".25" stroke="${c}" stroke-width="2.2"/><circle cx="60" cy="52" r="7.4" fill="#fff" fill-opacity=".25" stroke="${c}" stroke-width="2.2"/>
      <path d="M47.4 51.5 q2.6 -2 5.2 0" stroke="${c}" stroke-width="2.2" fill="none"/>`,
  }),
};

/**
 * @param {object} o
 * @param {string} o.main  Körperfarbe
 * @param {string} [o.acc] none | scarf | headphones | olive | glasses
 * @param {string} [o.accColor]
 * @param {boolean} [o.wave]  winkt mit einer Flosse
 * @param {boolean} [o.happy] Augen zu (freut sich)
 * @param {boolean} [o.fluffy] Küken-Flausch
 * @param {boolean} [o.book] hält ein Buch
 */
export function penguin(o) {
  const { main, acc = 'none', accColor = '#4F46E5', wave = false, happy = false, fluffy = false, book = false } = o;
  const a = ACC[acc](accColor);
  const tuft = fluffy
    ? `<path d="M44 28 q-4 -9 2 -12 M50 26 q0 -10 5 -12 M56 28 q4 -8 9 -6" stroke="${main}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`
    : `<path d="M49 27 q-3 -8 3 -11 M51.5 27 q4 -6 8.5 -4" stroke="${main}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  const fluff = fluffy
    ? `<path d="M21 56 q-4 3 -1 7 M79 56 q4 3 1 7 M24 78 q-4 2 -2 6 M76 78 q4 2 2 6" stroke="${main}" stroke-width="3" fill="none" stroke-linecap="round"/>`
    : '';
  const leftFlipper = wave
    ? `<ellipse cx="17" cy="45" rx="6.2" ry="14" transform="rotate(-38 17 45)" fill="${main}" ${OL}/><path d="M7 33 q-3 -3 -2 -7 M12 29 q-1 -4 1 -6" stroke="${main}" stroke-opacity=".55" stroke-width="1.8" fill="none" stroke-linecap="round"/>`
    : `<ellipse cx="21" cy="68" rx="6.2" ry="14" transform="rotate(22 21 68)" fill="${main}" ${OL}/>`;
  const rightFlipper = book ? '' : `<ellipse cx="79" cy="68" rx="6.2" ry="14" transform="rotate(-22 79 68)" fill="${main}" ${OL}/>`;
  const bookSvg = book
    ? `<g transform="rotate(-8 50 84)"><rect x="34" y="76" width="32" height="20" rx="2.5" fill="${accColor}" ${OL}/><path d="M50 76 v20" stroke="#fff" stroke-opacity=".6" stroke-width="1.4"/>
       <text x="42" y="90" font-family="Georgia,serif" font-size="9" fill="#fff" text-anchor="middle">α</text><text x="58" y="90" font-family="Georgia,serif" font-size="9" fill="#fff" text-anchor="middle">β</text></g>
       <ellipse cx="33" cy="82" rx="5.5" ry="9" transform="rotate(40 33 82)" fill="${main}" ${OL}/><ellipse cx="67" cy="82" rx="5.5" ry="9" transform="rotate(-40 67 82)" fill="${main}" ${OL}/>`
    : '';
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    ${a.back}
    <ellipse cx="38" cy="95" rx="7.5" ry="3.8" fill="${ORANGE}"/><ellipse cx="62" cy="95" rx="7.5" ry="3.8" fill="${ORANGE}"/>
    ${leftFlipper}${rightFlipper}${fluff}${tuft}
    <ellipse cx="50" cy="61" rx="30" ry="35" fill="${main}" ${OL}/>
    <path d="M50 41 C42 33 25 37 26 53 C27 67 40 72 50 72 C60 72 73 67 74 53 C75 37 58 33 50 41 Z" fill="#fff"/>
    <ellipse cx="50" cy="83" rx="18" ry="12" fill="#fff"/>
    ${happy ? happyEyes() : eyes()}${blush()}${beak()}
    ${a.front}${bookSvg}
  </svg>`;
}

// Die 5 Versionen zur Auswahl
export const versions = [
  { id: 'p1-klassisch', name: '1 · Klassisch', desc: 'Nachtblau, schlicht, winkt', o: { main: '#46527F', wave: true } },
  { id: 'p2-kueken', name: '2 · Flausch-Küken', desc: 'grau und flauschig wie ein Küken', o: { main: '#A4ACC0', fluffy: true, wave: true } },
  { id: 'p3-schal', name: '3 · Mit Schal', desc: 'Schal in der App-Farbe (Indigo)', o: { main: '#46527F', acc: 'scarf', accColor: '#4F46E5', wave: true } },
  { id: 'p4-kopfhoerer', name: '4 · Mit Kopfhörern', desc: 'passt zum Hören & Nachsprechen', o: { main: '#5B67A3', acc: 'headphones', accColor: '#4F46E5', wave: true } },
  { id: 'p5-olivenkranz', name: '5 · Mit Olivenkranz', desc: 'kleiner griechischer Akzent', o: { main: '#46527F', acc: 'olive', wave: true } },
];
