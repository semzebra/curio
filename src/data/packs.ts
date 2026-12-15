/**
 * Pacotes de tema: arquivos de dados (src/data/packs/*.json), revisáveis sem
 * programar. A família adiciona um pacote com um toque; as figuras entram
 * escondidas e a pasta, visível, dentro de "Mais coisas".
 */
import animais from './packs/animais.json';
import escola from './packs/escola.json';
import { createFolder, firstFree, MORE_THINGS, type Library } from './library';
import type { WordClass } from './vocabulary';

export type Pack = {
  id: string;
  name: string;
  /** desenho da pasta */
  symbol: string;
  /** o vocabulário já foi revisado por fonoaudiólogo(a)? */
  reviewed: boolean;
  words: { id: string; label: string; symbol: string; wordClass: Exclude<WordClass, 'folder'> }[];
};

export const PACKS = [animais, escola] as Pack[];

const wordId = (pack: Pack, id: string) => `pack-${pack.id}-${id}`;
const boardId = (pack: Pack) => `pack-${pack.id}`;

export type PackStatus = {
  /** "Mais coisas" existe, então dá para adicionar */
  ready: boolean;
  folder: boolean;
  present: number;
  total: number;
};

export function packStatus(library: Library, pack: Pack): PackStatus {
  return {
    ready: !!library.boards[MORE_THINGS.board],
    folder: !!library.boards[boardId(pack)],
    present: pack.words.filter((w) => library.buttons[wordId(pack, w.id)]).length,
    total: pack.words.length,
  };
}

/**
 * Adiciona o pacote dentro de "Mais coisas". Adicionar de novo não duplica nada:
 * só entra o que falta, em espaços vazios. Não move nem mostra figura nenhuma.
 */
export function addPack(library: Library, pack: Pack): Library {
  const host = MORE_THINGS.board;
  if (!library.boards[host]) return library;
  let next = library;
  if (!next.boards[boardId(pack)]) {
    const index = firstFree(next, host);
    if (index < 0) return library;
    next = createFolder(
      next,
      { boardId: host, index },
      { id: boardId(pack), label: pack.name.toLocaleLowerCase('pt-BR'), symbol: pack.symbol },
    );
    if (next === library) return library;
  }
  const board = boardId(pack);
  for (const word of pack.words) {
    const id = wordId(pack, word.id);
    const at = firstFree(next, board);
    if (next.buttons[id] || at < 0) continue;
    const cells = next.boards[board].cells.flat();
    cells[at] = id;
    next = {
      ...next,
      buttons: {
        ...next.buttons,
        [id]: { id, label: word.label, symbol: word.symbol, wordClass: word.wordClass },
      },
      boards: {
        ...next.boards,
        [board]: {
          ...next.boards[board],
          cells: [cells.slice(0, 6), cells.slice(6, 12), cells.slice(12)],
        },
      },
      // as figuras entram escondidas: o adulto escolhe o que a criança vê
      hidden: [...next.hidden, id],
    };
  }
  return next;
}
