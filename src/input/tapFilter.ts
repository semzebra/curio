/** Ignora toques repetidos na mesma figura e toques logo após trocar de prancha. */
export function createTapFilter(now: () => number = () => performance.now()) {
  const last = new Map<string, number>();
  let blockedUntil = 0;
  return {
    accept(id: string, repeatMs: number): boolean {
      const time = now();
      if (time < blockedUntil) return false;
      const previous = last.get(id);
      if (previous !== undefined && time - previous < repeatMs) return false;
      last.set(id, time);
      return true;
    },
    /** Depois de abrir uma pasta, o segundo toque de um toque duplo cairia em outra figura. */
    pause(ms: number) {
      blockedUntil = now() + ms;
    },
  };
}
