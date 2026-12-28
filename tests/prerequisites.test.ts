import { describe, expect, it } from 'vitest';
import type { LessonMeta } from '../src/domain/model';
import { lessonStates } from '../src/domain/prerequisites';

const lessons: LessonMeta[] = [
  { id: 'g1', area: 'grammar', title: '1', prereqs: [] },
  { id: 'g2', area: 'grammar', title: '2', prereqs: [{ kind: 'lesson', id: 'g1' }], recommendAtWords: 10 },
  { id: 'g3', area: 'grammar', title: '3', prereqs: [{ kind: 'lesson', id: 'g2' }, { kind: 'wordStage', stage: 2 }] },
  { id: 'v1', area: 'grammar', title: 'V', prereqs: [], optional: true },
];

describe('Voraussetzungen', () => {
  it('genau eine Lektion ist empfohlen, fehlende Voraussetzungen werden genannt', () => {
    const st = lessonStates(lessons, { isLessonDone: (id) => id === 'g1', isStageDone: () => false, learnedWords: 30 });
    expect(st.get('g1')!.status).toBe('done');
    expect(st.get('g2')!.status).toBe('recommended');
    expect(st.get('g3')!.status).toBe('missing');
    expect(st.get('g3')!.missing).toHaveLength(2);
    expect(st.get('v1')!.status).toBe('available');
  });

  it('Grammatik wird erst empfohlen, wenn die Wörter sie brauchen', () => {
    const st = lessonStates(lessons, { isLessonDone: (id) => id === 'g1', isStageDone: () => false, learnedWords: 5 });
    expect(st.get('g2')!.status).toBe('available');
  });
});
