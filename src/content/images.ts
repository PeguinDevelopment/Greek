// Bilder zu Wörtern: freie Emoji-Grafiken von OpenMoji (CC BY-SA 4.0, https://openmoji.org).
// Nur Wörter, die man eindeutig zeigen kann. Schlüssel = Wort-ID, Wert = OpenMoji-Code (Datei public/img/<code>.svg).
export const WORD_IMAGES: Record<string, string> = {};

export const imageOf = (wordId: string): string | undefined => {
  const code = WORD_IMAGES[wordId];
  return code ? `./img/${code}.svg` : undefined;
};
export const hasImage = (wordId: string): boolean => wordId in WORD_IMAGES;
