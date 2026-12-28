// Hilfen für Quizfragen.
export const shuffle = <T>(a: readonly T[]): T[] =>
  a.map((x) => [Math.random(), x] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1]);

/** Mehrfachauswahl: richtige Antwort plus bis zu n-1 andere aus dem Pool */
export function choice<T>(correct: T, pool: readonly T[], n: number, same: (a: T, b: T) => boolean): { options: T[]; answer: number } {
  const others = shuffle(pool.filter((x) => !same(x, correct))).slice(0, n - 1);
  const options = shuffle([correct, ...others]);
  return { options, answer: options.findIndex((x) => same(x, correct)) };
}

/** Bestanden ab 80 % */
export const PASS_RATIO = 0.8;
