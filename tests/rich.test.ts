import { describe, expect, it } from 'vitest';
import { parseRich, plainRich } from '../src/ui/rich';

describe('Auszeichnung', () => {
  it('erkennt fett, kursiv und Farben', () => {
    expect(parseRich('Das **ist** _wichtig_: [m|ο] καφές')).toEqual([
      { kind: 'text', text: 'Das ' },
      { kind: 'b', text: 'ist' },
      { kind: 'text', text: ' ' },
      { kind: 'i', text: 'wichtig' },
      { kind: 'text', text: ': ' },
      { kind: 'm', text: 'ο' },
      { kind: 'text', text: ' καφές' },
    ]);
  });
  it('Unterstrich innerhalb eines Worts ist kein Kursiv', () => {
    expect(parseRich('θέλ_ und to_pron')).toEqual([{ kind: 'text', text: 'θέλ_ und to_pron' }]);
  });
  it('Auszeichnung mitten im Wort', () => {
    expect(plainRich('έχ[hl|εις]')).toBe('έχεις');
    expect(parseRich('έχ[hl|εις]').length).toBe(2);
  });
});
