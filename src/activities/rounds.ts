import type { Picture } from '../data/pictures';

export function shuffle<T>(items: readonly T[], random = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export type Round = { options: Picture[]; target: number };

/** Três perguntas, cada uma com três figuras e um alvo diferente. */
export function findRounds(pool: Picture[], random = Math.random): Round[] {
  if (pool.length < 3) return [];
  return shuffle(pool, random)
    .slice(0, 3)
    .map((answer) => {
      const others = shuffle(
        pool.filter((p) => p.id !== answer.id),
        random,
      ).slice(0, 2);
      const options = shuffle([answer, ...others], random);
      return { options, target: options.indexOf(answer) };
    });
}
