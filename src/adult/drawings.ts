import { normalizeText } from '../data/library';

/** Todos os desenhos que acompanham o app. */
export const DRAWINGS = Object.keys(import.meta.glob('/public/symbols/*.svg'))
  .map((path) => path.split('/').pop()!.replace('.svg', ''))
  .map((symbol) => ({ id: symbol, symbol, label: symbol.replaceAll('-', ' ') }));

/** Desenhos cujo nome tem o que foi digitado, sem diferenciar acento nem maiúscula. */
export function findDrawings(query: string) {
  const wanted = normalizeText(query);
  return wanted ? DRAWINGS.filter((d) => normalizeText(d.label).includes(wanted)) : [];
}
