/**
 * A prancha da família: parte do vocabulário inicial e passa a ser editável.
 * Todas as funções devolvem uma cópia nova, o que torna o "desfazer" trivial.
 */
import { vocabulary, type BoardButton, type Vocabulary, type WordClass } from './vocabulary';

export type Library = Vocabulary & {
  /** botões escondidos; a posição deles continua reservada */
  hidden: string[];
};

export const ROWS = 3;
export const COLUMNS = 6;

export const WORD_CLASSES: { id: Exclude<WordClass, 'folder'>; name: string }[] = [
  { id: 'person', name: 'Pessoa' },
  { id: 'verb', name: 'Ação' },
  { id: 'descriptive', name: 'Descrição' },
  { id: 'noun', name: 'Coisa' },
  { id: 'social', name: 'Conversa' },
  { id: 'question', name: 'Pergunta' },
  { id: 'negation', name: 'Negação' },
];

const homeIds = (library: Vocabulary) =>
  library.boards[library.home].cells.flat().filter((id): id is string => id !== null);

export function defaultLibrary(mode: 'start' | 'all' = 'start'): Library {
  const base = structuredClone(vocabulary);
  const library = { ...base, hidden: [] as string[] };
  return mode === 'all' ? library : showStarter(library);
}

/** Células na ordem de leitura; figura escondida vira `null` no mesmo lugar. */
export function visibleCells(library: Library, boardId: string): (BoardButton | null)[] {
  const board = library.boards[boardId] ?? library.boards[library.home];
  const hidden = new Set(library.hidden);
  return board.cells
    .flat()
    .map((id) => (id && !hidden.has(id) ? (library.buttons[id] ?? null) : null));
}

export function toggleHidden(library: Library, id: string): Library {
  const hidden = library.hidden.includes(id)
    ? library.hidden.filter((other) => other !== id)
    : [...library.hidden, id];
  return { ...library, hidden };
}

/** Na prancha inicial, deixa só as figuras do começo. */
export function showStarter(library: Library): Library {
  const home = homeIds(library);
  return {
    ...library,
    hidden: [
      ...library.hidden.filter((id) => !home.includes(id)),
      ...home.filter((id) => !library.starter.includes(id)),
    ],
  };
}

export function showAll(library: Library, boardId: string): Library {
  const ids = new Set(library.boards[boardId].cells.flat());
  return { ...library, hidden: library.hidden.filter((id) => !ids.has(id)) };
}

/** Botões que aparecem em mais de uma prancha (o núcleo). */
export function sharedIds(library: Library): Set<string> {
  const count = new Map<string, number>();
  for (const board of Object.values(library.boards)) {
    for (const id of board.cells.flat()) if (id) count.set(id, (count.get(id) ?? 0) + 1);
  }
  return new Set([...count].filter(([, total]) => total > 1).map(([id]) => id));
}

/**
 * Troca duas posições. Se envolver uma palavra do núcleo, a troca vale para
 * todas as pranchas, para ela continuar no mesmo lugar em todo canto.
 */
export function swapCells(library: Library, boardId: string, a: number, b: number): Library {
  const shared = sharedIds(library);
  const here = library.boards[boardId].cells.flat();
  const everywhere = [here[a], here[b]].some((id) => id !== null && shared.has(id));
  const boards = Object.fromEntries(
    Object.entries(library.boards).map(([id, board]) => {
      if (!everywhere && id !== boardId) return [id, board];
      const flat = board.cells.flat();
      [flat[a], flat[b]] = [flat[b], flat[a]];
      return [id, { ...board, cells: toRows(flat) }];
    }),
  );
  return { ...library, boards };
}

const toRows = (flat: (string | null)[]) =>
  Array.from({ length: ROWS }, (_, row) => flat.slice(row * COLUMNS, (row + 1) * COLUMNS));

/** Cria ou altera um botão; `index` coloca um botão novo numa célula vazia. */
export function saveButton(
  library: Library,
  button: BoardButton,
  boardId: string,
  index: number,
): Library {
  const buttons = { ...library.buttons, [button.id]: button };
  if (library.buttons[button.id]) return { ...library, buttons };
  const flat = library.boards[boardId].cells.flat();
  if (flat[index] !== null) return library;
  flat[index] = button.id;
  const board = { ...library.boards[boardId], cells: toRows(flat) };
  return { ...library, buttons, boards: { ...library.boards, [boardId]: board } };
}

/** Pastas e núcleo não podem ser tirados, apenas escondidos. */
export const canRemove = (library: Library, id: string) =>
  !library.buttons[id]?.opens && !sharedIds(library).has(id);

export function removeButton(library: Library, id: string): Library {
  if (!canRemove(library, id)) return library;
  const boards = Object.fromEntries(
    Object.entries(library.boards).map(([key, board]) => [
      key,
      { ...board, cells: board.cells.map((row) => row.map((c) => (c === id ? null : c))) },
    ]),
  );
  const buttons = { ...library.buttons };
  delete buttons[id];
  return {
    ...library,
    boards,
    buttons,
    hidden: library.hidden.filter((other) => other !== id),
    starter: library.starter.filter((other) => other !== id),
  };
}

export const mediaIds = (library: Library): string[] =>
  Object.values(library.buttons).flatMap((b) => [b.image, b.audio].filter((id) => id != null));

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const isStrings = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((item) => typeof item === 'string');
const optionalString = (v: unknown) => v === undefined || typeof v === 'string';

function isButton(v: unknown, id: string): boolean {
  return (
    isObject(v) &&
    v.id === id &&
    typeof v.label === 'string' &&
    typeof v.symbol === 'string' &&
    /^[a-z0-9-]+$/.test(v.symbol) &&
    (v.wordClass === 'folder' || WORD_CLASSES.some((c) => c.id === v.wordClass)) &&
    optionalString(v.speech) &&
    optionalString(v.opens) &&
    optionalString(v.image) &&
    optionalString(v.audio)
  );
}

/** Confere um dado vindo do banco ou de um arquivo. Devolve `null` se não servir. */
export function parseLibrary(value: unknown): Library | null {
  if (!isObject(value)) return null;
  const { home, starter, hidden, buttons, boards } = value;
  if (typeof home !== 'string' || !isStrings(starter) || !isStrings(hidden)) return null;
  if (!isObject(buttons) || !isObject(boards) || !boards[home]) return null;
  if (!Object.entries(buttons).every(([id, b]) => isButton(b, id))) return null;
  const validBoards = Object.entries(boards).every(
    ([id, board]) =>
      isObject(board) &&
      board.id === id &&
      typeof board.name === 'string' &&
      Array.isArray(board.cells) &&
      board.cells.length === ROWS &&
      board.cells.every(
        (row) =>
          Array.isArray(row) &&
          row.length === COLUMNS &&
          row.every((c) => c === null || (typeof c === 'string' && Object.hasOwn(buttons, c))),
      ),
  );
  if (!validBoards) return null;
  const opensExisting = Object.values(buttons).every((b) => {
    const opens = (b as BoardButton).opens;
    return opens === undefined || Object.hasOwn(boards, opens);
  });
  return opensExisting ? (value as unknown as Library) : null;
}
