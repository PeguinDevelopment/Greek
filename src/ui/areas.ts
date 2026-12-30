// Die Bereiche der App: Titel, Icon, Farbklasse und Ziel.
import type { AreaId } from '../domain/model';
import type { IconName } from './icons';

export interface AreaInfo {
  id: AreaId;
  title: string;
  description: string;
  icon: IconName | 'alpha';
  cls: string;
  path: string;
}

export const AREAS: AreaInfo[] = [
  { id: 'alphabet', title: 'Alphabet & Aussprache', description: 'Buchstaben lesen und richtig aussprechen', icon: 'alpha', cls: 'a-alpha', path: '/area/alphabet' },
  { id: 'words', title: 'Wortschatz', description: 'Die häufigsten Wörter in echten Sätzen', icon: 'book', cls: 'a-words', path: '/words' },
  { id: 'verbs', title: 'Verben konjugieren', description: 'Verbtabellen und Formen-Training', icon: 'verb', cls: 'a-verb', path: '/verbs' },
  { id: 'grammar', title: 'Grammatik', description: 'Kurz, farbig und nur das Wichtige', icon: 'table', cls: 'a-gram', path: '/area/grammar' },
  { id: 'sounds', title: 'Laute unterscheiden', description: 'Hörtraining für schwierige Laute', icon: 'ear', cls: 'a-laute', path: '/area/sounds' },
  { id: 'shadowing', title: 'Nachsprechen', description: 'Mitsprechen und die Satzmelodie vergleichen', icon: 'wave', cls: 'a-nach', path: '/area/shadowing' },
  { id: 'family', title: 'Mit der Familie sprechen', description: 'Situationen und kleine Aufgaben für zu Hause', icon: 'users', cls: 'a-fam', path: '/area/family' },
  { id: 'listening', title: 'Zuhören', description: 'Podcasts und Videos, passend zu deinem Stand', icon: 'headphones', cls: 'a-hoer', path: '/listen' },
];

export const areaInfo = (id: AreaId): AreaInfo => AREAS.find((a) => a.id === id)!;
