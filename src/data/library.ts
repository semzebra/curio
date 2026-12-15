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

const cellsOf = (library: Library, boardId: string) => library.boards[boardId]?.cells.flat() ?? [];

/** A prancha e todas as que se alcançam abrindo pastas a partir dela. */
export function reachable(library: Library, boardId: string): Set<string> {
  const seen = new Set<string>();
  const visit = (id: string) => {
    if (seen.has(id) || !library.boards[id]) return;
    seen.add(id);
    for (const cell of cellsOf(library, id)) {
      const opens = cell ? library.buttons[cell]?.opens : undefined;
      if (opens) visit(opens);
    }
  };
  visit(boardId);
  return seen;
}

/** Quantas pastas se pode abrir uma dentro da outra, a partir da prancha inicial. */
export const MAX_FOLDER_DEPTH = 2;

/** Pranchas na ordem em que se chega a elas (profundidade primeiro), com o caminho de cada uma. */
function walk(library: Library): { id: string; path: string[] }[] {
  const seen = new Set<string>();
  const found: { id: string; path: string[] }[] = [];
  const visit = (id: string, path: string[]) => {
    if (seen.has(id) || !library.boards[id]) return;
    seen.add(id);
    found.push({ id, path });
    for (const cell of cellsOf(library, id)) {
      const opens = cell ? library.buttons[cell]?.opens : undefined;
      if (opens) visit(opens, [...path, opens]);
    }
  };
  visit(library.home, [library.home]);
  return found;
}

/** Caminho da prancha inicial até esta: "Início > Mais coisas > Animais". */
export function boardPath(library: Library, boardId: string): { id: string; name: string }[] {
  const path = walk(library).find((item) => item.id === boardId)?.path ?? [library.home];
  return path.map((id) => ({ id, name: library.boards[id].name }));
}

/** Todas as pranchas em árvore, com o nível de cada uma (a inicial é 0). */
export function boardTree(library: Library): { id: string; name: string; depth: number }[] {
  const items = walk(library).map(({ id, path }) => ({
    id,
    name: library.boards[id].name,
    depth: path.length - 1,
  }));
  const reached = new Set(items.map((item) => item.id));
  const orphans = Object.values(library.boards)
    .filter((b) => !reached.has(b.id))
    .map((b) => ({ id: b.id, name: b.name, depth: 1 }));
  return [...items, ...orphans];
}

export const depthOf = (library: Library, boardId: string) =>
  (walk(library).find((item) => item.id === boardId)?.path.length ?? 2) - 1;

/** Quantos níveis de pasta existem abaixo desta prancha. */
function heightOf(library: Library, boardId: string): number {
  const below = cellsOf(library, boardId).flatMap((cell) => {
    const opens = cell ? library.buttons[cell]?.opens : undefined;
    return opens && opens !== boardId ? [1 + heightOf(library, opens)] : [];
  });
  return Math.max(0, ...below);
}

/** Por que não dá para criar uma pasta nesta prancha; `null` quando dá. */
export function folderBlocker(library: Library, boardId: string): string | null {
  return depthOf(library, boardId) >= MAX_FOLDER_DEPTH
    ? 'Pastas dentro de pastas vão só até o segundo nível.'
    : null;
}

/** Posição e id de cada palavra do núcleo, lidos da prancha inicial. */
export function coreLayout(library: Library): { index: number; id: string }[] {
  const shared = sharedIds(library);
  return cellsOf(library, library.home).flatMap((id, index) =>
    id && shared.has(id) ? [{ index, id }] : [],
  );
}

const capitalize = (text: string) => text.charAt(0).toLocaleUpperCase('pt-BR') + text.slice(1);

/**
 * Cria uma pasta no espaço vazio `index` de `boardId`. A prancha nova já traz o
 * núcleo nas mesmas posições das outras e deixa o resto livre.
 */
export function createFolder(
  library: Library,
  at: { boardId: string; index: number },
  folder: { id: string; label: string; symbol: string; image?: string },
): Library {
  const flat = cellsOf(library, at.boardId);
  const label = folder.label.trim();
  if (!label || flat[at.index] !== null || folderBlocker(library, at.boardId)) return library;
  const buttonId = `pasta-${folder.id}`;
  if (library.buttons[buttonId] || library.boards[folder.id]) return library;
  const cells: (string | null)[] = Array(ROWS * COLUMNS).fill(null);
  for (const { index, id } of coreLayout(library)) cells[index] = id;
  flat[at.index] = buttonId;
  return {
    ...library,
    buttons: {
      ...library.buttons,
      [buttonId]: {
        id: buttonId,
        label,
        symbol: folder.symbol,
        wordClass: 'folder',
        opens: folder.id,
        ...(folder.image ? { image: folder.image } : {}),
      },
    },
    boards: {
      ...library.boards,
      [at.boardId]: { ...library.boards[at.boardId], cells: toRows(flat) },
      [folder.id]: { id: folder.id, name: capitalize(label), cells: toRows(cells) },
    },
  };
}

/** Troca o nome da pasta, na figura e na prancha dela. */
export function renameFolder(library: Library, buttonId: string, label: string): Library {
  const button = library.buttons[buttonId];
  const name = label.trim();
  if (!button?.opens || !name || !library.boards[button.opens]) return library;
  return {
    ...library,
    buttons: { ...library.buttons, [buttonId]: { ...button, label: name } },
    boards: {
      ...library.boards,
      [button.opens]: { ...library.boards[button.opens], name: capitalize(name) },
    },
  };
}

/** Troca o desenho (ou a foto) da pasta. */
export function setFolderDrawing(
  library: Library,
  buttonId: string,
  drawing: { symbol: string; image?: string },
): Library {
  const button = library.buttons[buttonId];
  if (!button?.opens) return library;
  const { image: _old, ...rest } = button;
  const next = {
    ...rest,
    symbol: drawing.symbol,
    ...(drawing.image ? { image: drawing.image } : {}),
  };
  return { ...library, buttons: { ...library.buttons, [buttonId]: next } };
}

export const MORE_THINGS = { board: 'mais-coisas', button: 'pasta-mais-coisas' };

/** Só quem não tem a pasta "Mais coisas" pode adicioná-la. */
export const canAddMoreThings = (library: Library) =>
  !library.boards[MORE_THINGS.board] &&
  !library.buttons[MORE_THINGS.button] &&
  folderBlocker(library, library.home) === null;

/** Figuras da prancha inicial que podem trocar de lugar com a pasta: nunca o núcleo nem pastas. */
export function moreThingsCandidates(library: Library): string[] {
  const core = sharedIds(library);
  return cellsOf(library, library.home).filter(
    (id): id is string => id !== null && !core.has(id) && !library.buttons[id]?.opens,
  );
}

/** A figura sugerida para dar o lugar à pasta: "dormir", se estiver na prancha inicial. */
export function suggestedForMoreThings(library: Library): string | undefined {
  const options = moreThingsCandidates(library);
  return options.includes('dormir') ? 'dormir' : options.at(-1);
}

/**
 * Põe a pasta "Mais coisas" no lugar de uma figura da prancha inicial, e a figura
 * vai para dentro dela. A pasta fica escondida se a figura estava escondida,
 * para a tela da criança não ganhar nada que a família não tenha escolhido.
 */
export function addMoreThings(library: Library, figureId: string): Library {
  if (!canAddMoreThings(library) || !moreThingsCandidates(library).includes(figureId)) {
    return library;
  }
  const index = cellsOf(library, library.home).indexOf(figureId);
  const homeCells = cellsOf(library, library.home);
  homeCells[index] = null;
  const emptied: Library = {
    ...library,
    boards: {
      ...library.boards,
      [library.home]: { ...library.boards[library.home], cells: toRows(homeCells) },
    },
  };
  const created = createFolder(
    emptied,
    { boardId: library.home, index },
    { id: MORE_THINGS.board, label: 'mais coisas', symbol: 'mais-coisas' },
  );
  if (created === emptied) return library;
  const core = new Set(coreLayout(library).map((c) => c.index));
  const inside = cellsOf(created, MORE_THINGS.board);
  const free = inside.findIndex((cell, i) => cell === null && !core.has(i));
  inside[free] = figureId;
  return {
    ...created,
    boards: {
      ...created.boards,
      [MORE_THINGS.board]: { ...created.boards[MORE_THINGS.board], cells: toRows(inside) },
    },
    hidden: library.hidden.includes(figureId)
      ? [...library.hidden, MORE_THINGS.button]
      : library.hidden,
  };
}

/** Texto sem acento nem maiúscula, para comparar o que a pessoa digitou. */
export const normalizeText = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('pt-BR')
    .trim();

export type SearchHit = {
  id: string;
  label: string;
  /** a primeira prancha em que a figura aparece */
  boardId: string;
  /** nomes do caminho: Início, Comidas, … */
  path: string[];
  /** a figura em si está escondida */
  hidden: boolean;
  /** pastas do caminho que estão escondidas */
  hiddenFolders: string[];
};

/** Os botões das pastas que levam da prancha inicial até esta prancha. */
function folderButtonsTo(library: Library, boardId: string): string[] {
  const path = walk(library).find((item) => item.id === boardId)?.path ?? [];
  return path.slice(1).flatMap((id, i) => {
    const folder = cellsOf(library, path[i]).find(
      (cell) => cell && library.buttons[cell]?.opens === id,
    );
    return folder ? [folder] : [];
  });
}

/** Procura por nome ou texto falado, sem diferenciar acento nem maiúscula. */
export function searchLibrary(library: Library, query: string): SearchHit[] {
  const wanted = normalizeText(query);
  if (!wanted) return [];
  const boards = walk(library);
  const hidden = new Set(library.hidden);
  return Object.values(library.buttons).flatMap((button) => {
    const text = `${normalizeText(button.label)} ${normalizeText(button.speech ?? '')}`;
    if (!text.includes(wanted)) return [];
    const where = boards.find((item) => cellsOf(library, item.id).includes(button.id));
    if (!where) return [];
    return [
      {
        id: button.id,
        label: button.label,
        boardId: where.id,
        path: boardPath(library, where.id).map((step) => step.name),
        hidden: hidden.has(button.id),
        hiddenFolders: folderButtonsTo(library, where.id).filter((id) => hidden.has(id)),
      },
    ];
  });
}

/** Mostra a figura e as pastas escondidas do caminho até ela. */
export function revealFigure(library: Library, id: string): Library {
  const hit = searchLibrary(library, library.buttons[id]?.label ?? '').find((h) => h.id === id);
  if (!hit) return library;
  const gone = new Set([id, ...hit.hiddenFolders]);
  return { ...library, hidden: library.hidden.filter((other) => !gone.has(other)) };
}

/** Primeiro espaço vazio da prancha, ou -1 se estiver cheia. Nunca empurra figuras. */
export const firstFree = (library: Library, boardId: string) =>
  cellsOf(library, boardId).indexOf(null);

/** Pranchas com pelo menos um espaço vazio, em árvore. */
export const boardsWithRoom = (library: Library) =>
  boardTree(library).filter((item) => firstFree(library, item.id) >= 0);

/**
 * A pasta que combina com um desenho: a do vocabulário original que traz esse
 * desenho, se a família ainda a tem; senão "Mais coisas", ou a prancha inicial.
 */
export function suggestFolder(library: Library, symbol: string): string {
  for (const [boardId, board] of Object.entries(vocabulary.boards)) {
    const core = boardId === vocabulary.home ? new Set<string>() : sharedOriginals;
    const found = board.cells
      .flat()
      .some((id) => id && !core.has(id) && vocabulary.buttons[id]?.symbol === symbol);
    if (found && library.boards[boardId] && boardId !== library.home) return boardId;
  }
  return library.boards[MORE_THINGS.board] ? MORE_THINGS.board : library.home;
}

const sharedOriginals = sharedIds({ ...vocabulary, hidden: [] });

/** Por que a figura não pode ser tirada agora; `null` quando pode. */
export function removeBlocker(library: Library, id: string): string | null {
  const opens = library.buttons[id]?.opens;
  // o núcleo, que toda pasta tem, não conta: a pasta está vazia sem as outras figuras
  const core = sharedIds(library);
  if (opens && cellsOf(library, opens).some((cell) => cell !== null && !core.has(cell))) {
    return 'Esvazie a pasta antes: mova ou tire as figuras que estão nela.';
  }
  return null;
}

export const canRemove = (library: Library, id: string) => removeBlocker(library, id) === null;

/** Tira a figura de todas as pranchas. Uma pasta vazia leva a prancha junto. */
export function removeButton(library: Library, id: string): Library {
  if (!library.buttons[id] || !canRemove(library, id)) return library;
  const folder = library.buttons[id].opens;
  const boards = Object.fromEntries(
    Object.entries(library.boards)
      .filter(([key]) => key !== folder)
      .map(([key, board]) => [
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

/** Onde "dormir" ficava na prancha inicial antes de existir a pasta "Mais coisas". */
const LEGACY_SLEEP_INDEX = 16;

/** Figuras do vocabulário original que não estão mais na prancha da família. */
export const missingOriginals = (library: Library): string[] =>
  Object.keys(vocabulary.buttons).filter(
    // "Mais coisas" não é uma figura que a família tirou: quem não a tem a adiciona à parte
    (id) => !library.buttons[id] && id !== MORE_THINGS.button,
  );

/**
 * Traz de volta as figuras originais tiradas. Cada uma volta ao lugar de antes
 * ou, se ele foi tomado, ao primeiro espaço vazio da mesma prancha.
 */
export function restoreOriginals(library: Library): Library {
  const next: Library = structuredClone(library);
  // pastas primeiro: as figuras de dentro precisam da prancha
  const ids = missingOriginals(library).sort(
    (a, b) => Number(!!vocabulary.buttons[b].opens) - Number(!!vocabulary.buttons[a].opens),
  );
  for (const id of ids) {
    const original = vocabulary.buttons[id];
    if (original.opens && !next.boards[original.opens]) {
      const board = vocabulary.boards[original.opens];
      next.boards[board.id] = { ...board, cells: board.cells.map((row) => row.map(() => null)) };
    }
    let placed = false;
    for (const [boardId, board] of Object.entries(vocabulary.boards)) {
      const wanted = board.cells.flat().indexOf(id);
      // prancha de antes de "Mais coisas": "dormir" volta ao lugar de sempre
      if (id === 'dormir' && boardId === MORE_THINGS.board && !next.boards[boardId]) {
        if (next.boards[library.home]) {
          const flat = next.boards[library.home].cells.flat();
          const at = flat[LEGACY_SLEEP_INDEX] === null ? LEGACY_SLEEP_INDEX : flat.indexOf(null);
          if (at >= 0) {
            flat[at] = id;
            next.boards[library.home] = { ...next.boards[library.home], cells: toRows(flat) };
            placed = true;
          }
        }
        continue;
      }
      if (wanted < 0 || !next.boards[boardId]) continue;
      const flat = next.boards[boardId].cells.flat();
      const at = flat[wanted] === null ? wanted : flat.indexOf(null);
      if (at < 0) continue;
      flat[at] = id;
      next.boards[boardId] = { ...next.boards[boardId], cells: toRows(flat) };
      placed = true;
    }
    if (!placed) continue;
    next.buttons[id] = structuredClone(original);
    if (vocabulary.starter.includes(id)) next.starter.push(id);
  }
  return next;
}

/** Por que a figura não pode ir para lá; `null` quando pode. Dentro da mesma prancha, sempre pode. */
export function moveBlocker(
  library: Library,
  from: { boardId: string; index: number },
  to: { boardId: string; index: number },
): string | null {
  if (from.boardId === to.boardId) return null;
  const mine = cellsOf(library, from.boardId)[from.index];
  const theirs = cellsOf(library, to.boardId)[to.index];
  if (!mine) return 'Não há figura para mover.';
  const shared = sharedIds(library);
  if (shared.has(mine)) {
    return 'As palavras do núcleo ficam em todas as pastas, no mesmo lugar. Elas só trocam de lugar dentro da mesma prancha.';
  }
  if (theirs && shared.has(theirs)) return 'Esse lugar é de uma palavra do núcleo.';
  // uma pasta não pode ir parar dentro dela mesma, nem de uma pasta que ela contém
  const inside = (folder: string | undefined, board: string) =>
    !!folder && reachable(library, folder).has(board);
  if (inside(library.buttons[mine].opens, to.boardId)) {
    return 'Uma pasta não pode ir para dentro dela mesma.';
  }
  if (theirs && inside(library.buttons[theirs].opens, from.boardId)) {
    return 'Essa troca deixaria uma pasta dentro dela mesma.';
  }
  const tooDeep = (folder: string | undefined, board: string) =>
    !!folder && depthOf(library, board) + 1 + heightOf(library, folder) > MAX_FOLDER_DEPTH;
  if (tooDeep(library.buttons[mine].opens, to.boardId)) {
    return 'Pastas dentro de pastas vão só até o segundo nível.';
  }
  if (theirs && tooDeep(library.buttons[theirs].opens, from.boardId)) {
    return 'Essa troca deixaria pastas fundas demais.';
  }
  return null;
}

/** Leva a figura para outra posição, de outra prancha se for o caso; quem estava lá vai para a origem. */
export function moveButton(
  library: Library,
  from: { boardId: string; index: number },
  to: { boardId: string; index: number },
): Library {
  if (from.boardId === to.boardId) return swapCells(library, from.boardId, from.index, to.index);
  if (moveBlocker(library, from, to)) return library;
  const source = cellsOf(library, from.boardId);
  const target = cellsOf(library, to.boardId);
  [source[from.index], target[to.index]] = [target[to.index], source[from.index]];
  return {
    ...library,
    boards: {
      ...library.boards,
      [from.boardId]: { ...library.boards[from.boardId], cells: toRows(source) },
      [to.boardId]: { ...library.boards[to.boardId], cells: toRows(target) },
    },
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
  return opensExisting ? updateSymbols(value as unknown as Library) : null;
}

/**
 * Figuras do vocabulário inicial que ganharam desenho novo. A prancha já salva
 * guarda o desenho antigo; só troca se a família não pôs foto própria.
 */
const NEW_SYMBOLS: { id: string; from: string; to: string }[] = [
  { id: 'barulho', from: 'fone', to: 'barulho' },
];

export function updateSymbols(library: Library): Library {
  const stale = NEW_SYMBOLS.filter(({ id, from }) => {
    const button = library.buttons[id];
    return button && button.symbol === from && !button.image;
  });
  if (stale.length === 0) return library;
  const buttons = { ...library.buttons };
  for (const { id, to } of stale) buttons[id] = { ...buttons[id], symbol: to };
  return { ...library, buttons };
}
