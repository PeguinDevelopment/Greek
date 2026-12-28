// Koukos, der Pinguin (Version 1 „Klassisch“ aus screenshots/_quelle/pinguin.mjs).
// Er erscheint nur bei Begrüßung, Tipps und Lob – nie während einer Aufgabe.

export type KoukosMood = 'wave' | 'calm' | 'happy' | 'book';

const MAIN = '#46527F';
const INK = '#2f3147';
const OL = 'stroke="rgba(47,49,71,.22)" stroke-width="1.6"';
const ORANGE = '#F6A04D';
const ACCENT = '#4F46E5';

const eyes = (y = 52, dx = 10, r = 4) =>
  [50 - dx, 50 + dx]
    .map((x) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x + 1.4}" cy="${y - 1.5}" r="${r * 0.36}" fill="#fff"/><circle cx="${x - 1.2}" cy="${y + 1.4}" r="${r * 0.16}" fill="#fff" opacity=".8"/>`)
    .join('');
const happyEyes = (y = 52, dx = 10) =>
  [50 - dx, 50 + dx].map((x) => `<path d="M${x - 4} ${y + 1} q4 -5 8 0" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`).join('');
const blush = (y = 60, dx = 18) =>
  `<ellipse cx="${50 - dx}" cy="${y}" rx="4.8" ry="2.8" fill="#ff8fa3" opacity=".38"/><ellipse cx="${50 + dx}" cy="${y}" rx="4.8" ry="2.8" fill="#ff8fa3" opacity=".38"/>`;
const beak = (y = 57) => `<path d="M45.6 ${y} Q50 ${y - 1.8} 54.4 ${y} Q50 ${y + 5.6} 45.6 ${y} Z" fill="${ORANGE}"/>`;

export function koukosSvg(mood: KoukosMood = 'wave'): string {
  const wave = mood === 'wave' || mood === 'happy';
  const book = mood === 'book';
  const tuft = `<path d="M49 27 q-3 -8 3 -11 M51.5 27 q4 -6 8.5 -4" stroke="${MAIN}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  const leftFlipper = wave
    ? `<ellipse cx="17" cy="45" rx="6.2" ry="14" transform="rotate(-38 17 45)" fill="${MAIN}" ${OL}/><path d="M7 33 q-3 -3 -2 -7 M12 29 q-1 -4 1 -6" stroke="${MAIN}" stroke-opacity=".55" stroke-width="1.8" fill="none" stroke-linecap="round"/>`
    : book
      ? ''
      : `<ellipse cx="21" cy="68" rx="6.2" ry="14" transform="rotate(22 21 68)" fill="${MAIN}" ${OL}/>`;
  const rightFlipper = book ? '' : `<ellipse cx="79" cy="68" rx="6.2" ry="14" transform="rotate(-22 79 68)" fill="${MAIN}" ${OL}/>`;
  const bookSvg = book
    ? `<g transform="rotate(-8 50 84)"><rect x="34" y="76" width="32" height="20" rx="2.5" fill="${ACCENT}" ${OL}/><path d="M50 76 v20" stroke="#fff" stroke-opacity=".6" stroke-width="1.4"/>
       <text x="42" y="90" font-family="Georgia,serif" font-size="9" fill="#fff" text-anchor="middle">α</text><text x="58" y="90" font-family="Georgia,serif" font-size="9" fill="#fff" text-anchor="middle">β</text></g>
       <ellipse cx="33" cy="82" rx="5.5" ry="9" transform="rotate(40 33 82)" fill="${MAIN}" ${OL}/><ellipse cx="67" cy="82" rx="5.5" ry="9" transform="rotate(-40 67 82)" fill="${MAIN}" ${OL}/>`
    : '';
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <ellipse cx="38" cy="95" rx="7.5" ry="3.8" fill="${ORANGE}"/><ellipse cx="62" cy="95" rx="7.5" ry="3.8" fill="${ORANGE}"/>
    ${leftFlipper}${rightFlipper}${tuft}
    <ellipse cx="50" cy="61" rx="30" ry="35" fill="${MAIN}" ${OL}/>
    <path d="M50 41 C42 33 25 37 26 53 C27 67 40 72 50 72 C60 72 73 67 74 53 C75 37 58 33 50 41 Z" fill="#fff"/>
    <ellipse cx="50" cy="83" rx="18" ry="12" fill="#fff"/>
    ${mood === 'happy' ? happyEyes() : eyes()}${blush()}${beak()}
    ${bookSvg}
  </svg>`;
}
