/** Figuras usadas em rotina e atividades: botões da prancha ou desenhos de rotina. */
import type { Library } from './library';

export type Picture = {
  id: string;
  label: string;
  symbol: string;
  image?: string;
  audio?: string;
  speech?: string;
};

const ROUTINE: [string, string][] = [
  ['acordar', 'acordar'],
  ['escovar', 'escovar'],
  ['roupa', 'roupa'],
  ['escola', 'escola'],
  ['parque', 'parque'],
  ['banho', 'banho'],
  ['lanche', 'lanche'],
  ['respirar', 'respirar'],
  ['fone', 'fone'],
  ['cantinho', 'cantinho'],
  ['ir', 'ir'],
];

export const routinePictures: Picture[] = ROUTINE.map(([symbol, label]) => ({
  id: `rotina:${symbol}`,
  label,
  symbol,
}));

export const allPictures = (library: Library): Picture[] => [
  ...routinePictures,
  ...Object.values(library.buttons).filter((b) => !b.opens),
];

export const findPicture = (library: Library, id: string): Picture | undefined =>
  id.startsWith('rotina:') ? routinePictures.find((p) => p.id === id) : library.buttons[id];

/** Figuras das pastas indicadas, sem o núcleo e sem as escondidas. */
export function folderPictures(library: Library, boardIds: string[]): Picture[] {
  const core = new Set(library.boards[library.home].cells.flat());
  const hidden = new Set(library.hidden);
  const ids = boardIds.flatMap((id) => library.boards[id]?.cells.flat() ?? []);
  return [...new Set(ids)].flatMap((id) => {
    const button = id && !core.has(id) && !hidden.has(id) ? library.buttons[id] : undefined;
    return button && !button.opens ? [button] : [];
  });
}
