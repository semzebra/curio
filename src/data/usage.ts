/** Registro de uso: desligado por padrão, só no aparelho, fácil de apagar. */
export type Usage = { enabled: boolean; since?: number; counts: Record<string, number> };

const KEY = 'curio:usage';
const EMPTY: Usage = { enabled: false, counts: {} };

export function loadUsage(): Usage {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return saved && typeof saved.counts === 'object' ? saved : EMPTY;
  } catch {
    return EMPTY;
  }
}

export function saveUsage(usage: Usage) {
  try {
    localStorage.setItem(KEY, JSON.stringify(usage));
  } catch {
    // registro é opcional
  }
}

export function recordUse(label: string) {
  const usage = loadUsage();
  if (!usage.enabled) return;
  saveUsage({ ...usage, counts: { ...usage.counts, [label]: (usage.counts[label] ?? 0) + 1 } });
}
