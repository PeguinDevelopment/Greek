// Kleine Auszeichnung in Lerntexten (siehe content/types.ts):
//   **fett**  _kursiv_  [m|…] [f|…] [n|…] (Genus)  [hl|…] (Merkmal)  [st|…] (betonte Silbe)

export type RichKind = 'text' | 'b' | 'i' | 'm' | 'f' | 'n' | 'hl' | 'st';
export interface RichSegment {
  kind: RichKind;
  text: string;
}

const PATTERN = /\*\*([^*]+)\*\*|(?<![\p{L}\p{N}])_([^_]+)_(?![\p{L}\p{N}])|\[(m|f|n|hl|st)\|([^\]]+)\]/gu;

export function parseRich(input: string): RichSegment[] {
  const out: RichSegment[] = [];
  let last = 0;
  for (const m of input.matchAll(PATTERN)) {
    const at = m.index ?? 0;
    if (at > last) out.push({ kind: 'text', text: input.slice(last, at) });
    if (m[1] !== undefined) out.push({ kind: 'b', text: m[1] });
    else if (m[2] !== undefined) out.push({ kind: 'i', text: m[2] });
    else out.push({ kind: m[3] as RichKind, text: m[4]! });
    last = at + m[0].length;
  }
  if (last < input.length) out.push({ kind: 'text', text: input.slice(last) });
  return out;
}

/** Text ohne Auszeichnung (z. B. für die Sprachausgabe) */
export const plainRich = (input: string): string => parseRich(input).map((s) => s.text).join('');
