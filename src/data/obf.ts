/**
 * Open Board Format (.obf/.obz): trocar pranchas com outros aplicativos de CAA.
 * Especificação: https://www.openboardformat.org (formato "open-board-0.1").
 *
 * O arquivo é tratado como não confiável: tamanho limitado (também depois de
 * descompactar), caminhos só dentro do pacote, nenhuma URL externa é carregada
 * e as mídias passam por checagem de tipo.
 */
import {
  strFromU8,
  strToU8,
  Unzip,
  UnzipInflate,
  UnzipPassThrough,
  zipSync,
  type Zippable,
} from 'fflate';
import type { Media } from './db';
import {
  COLUMNS,
  depthOf,
  firstFree,
  folderBlocker,
  MAX_FOLDER_DEPTH,
  parseLibrary,
  reachable,
  ROWS,
  WORD_CLASSES,
  type Library,
} from './library';
import type { BoardButton, WordClass } from './vocabulary';

export const OBF_LIMITS = {
  /** arquivo recebido */
  file: 25 * 1024 * 1024,
  /** tudo depois de descompactar */
  total: 60 * 1024 * 1024,
  /** uma mídia */
  media: 5 * 1024 * 1024,
  /** um .obf ou o manifesto */
  json: 2 * 1024 * 1024,
  entries: 3000,
  boards: 200,
  buttonsPerBoard: 500,
};

/** Erro com mensagem pronta para o adulto. */
export class ObfError extends Error {}

const invalid = () => new ObfError('Este arquivo não é uma prancha OBF/OBZ válida.');

// ---------- cores ----------

const COLORS: Record<WordClass, [string, string]> = {
  person: ['#fff0b3', '#b98c00'],
  verb: ['#d7f0d3', '#358a43'],
  descriptive: ['#d8e9fb', '#3474bd'],
  noun: ['#ffe2c6', '#c4690f'],
  social: ['#fbdce6', '#c24e77'],
  question: ['#e8dff8', '#7b57bc'],
  negation: ['#fbd5cf', '#bc3925'],
  folder: ['#e3e9f3', '#4b5873'],
};

const rgb = (hex: string) =>
  `rgb(${[1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;

// ---------- tipos de mídia ----------

type Kind = 'image' | 'sound';
const startsWith = (b: Uint8Array, bytes: number[], at = 0) =>
  bytes.every((v, i) => b[at + i] === v);

/** Descobre o tipo pelos primeiros bytes; o tipo declarado no arquivo não vale. */
export function sniffMedia(bytes: Uint8Array, kind: Kind): string | null {
  if (bytes.length < 12) return null;
  if (kind === 'image') {
    if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47])) return 'image/png';
    if (startsWith(bytes, [0xff, 0xd8, 0xff])) return 'image/jpeg';
    if (startsWith(bytes, [0x47, 0x49, 0x46, 0x38])) return 'image/gif';
    if (
      startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) &&
      startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8)
    ) {
      return 'image/webp';
    }
    const head = strFromU8(bytes.subarray(0, Math.min(bytes.length, 4096))).replace(/^﻿/, '');
    if (/^\s*(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)?(<!DOCTYPE[^>]*>\s*)?<svg[\s>]/i.test(head)) {
      // um desenho nunca precisa de código nem de coisas de fora
      const all = strFromU8(bytes);
      if (
        /<script|<foreignObject|javascript:|\son\w+\s*=|<(?:image|use)[^>]+href\s*=\s*["'](?!#)/i.test(
          all,
        )
      ) {
        return null;
      }
      return 'image/svg+xml';
    }
    return null;
  }
  if (startsWith(bytes, [0x49, 0x44, 0x33]) || (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)) {
    return 'audio/mpeg';
  }
  if (startsWith(bytes, [0x4f, 0x67, 0x67, 0x53])) return 'audio/ogg';
  if (
    startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) &&
    startsWith(bytes, [0x57, 0x41, 0x56, 0x45], 8)
  ) {
    return 'audio/wav';
  }
  if (startsWith(bytes, [0x1a, 0x45, 0xdf, 0xa3])) return 'audio/webm';
  if (startsWith(bytes, [0x66, 0x74, 0x79, 0x70], 4)) return 'audio/mp4';
  return null;
}

const EXTENSION: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
  'audio/mpeg': 'mp3',
  'audio/ogg': 'ogg',
  'audio/wav': 'wav',
  'audio/webm': 'webm',
  'audio/mp4': 'm4a',
};

// ---------- caminhos ----------

/** Caminho relativo e limpo, ou `null` se sair do pacote ou não parecer um caminho. */
export function safePath(path: unknown): string | null {
  if (typeof path !== 'string' || path.length === 0 || path.length > 200) return null;
  if (/[\\\0:]/.test(path) || path.startsWith('/')) return null;
  const parts = path.replace(/^(\.\/)+/, '').split('/');
  if (parts.some((part) => part === '' || part === '.' || part === '..')) return null;
  return parts.join('/');
}

// ---------- exportar ----------

type Exported = { id: string; path: string; type: string; bytes: Uint8Array; symbol?: string };

type ExportOptions = {
  /** prancha em que o arquivo começa; as pastas a partir dela vão junto. Padrão: a inicial. */
  root?: string;
  /** conteúdo do desenho (svg) de uma figura; sem ele, a figura sai sem imagem */
  loadSymbol: (symbol: string) => Promise<Uint8Array | undefined>;
};

/** Monta o .obz: pranchas, desenhos, fotos e vozes. */
export async function exportObz(
  library: Library,
  media: Record<string, { blob: Blob }>,
  { root = library.home, loadSymbol }: ExportOptions,
): Promise<Uint8Array> {
  if (!library.boards[root]) throw new ObfError('Essa prancha não existe mais.');
  const boardIds = [...reachable(library, root)];
  const boardPath = new Map(boardIds.map((id, i) => [id, `boards/${i}.obf`]));
  const images = new Map<string, Exported>();
  const sounds = new Map<string, Exported>();
  const hidden = new Set(library.hidden);

  async function imageOf(button: BoardButton): Promise<string | undefined> {
    const photo = button.image ? media[button.image] : undefined;
    if (photo) {
      const id = `img-${button.image}`;
      if (!images.has(id)) {
        const bytes = new Uint8Array(await photo.blob.arrayBuffer());
        const type = sniffMedia(bytes, 'image') ?? 'image/png';
        images.set(id, {
          id,
          type,
          bytes,
          path: `images/${images.size}.${EXTENSION[type] ?? 'bin'}`,
        });
      }
      return id;
    }
    const id = `sym-${button.symbol}`;
    if (!images.has(id)) {
      const bytes = await loadSymbol(button.symbol);
      if (!bytes) return undefined;
      images.set(id, {
        id,
        type: 'image/svg+xml',
        bytes,
        path: `images/symbols/${button.symbol}.svg`,
        symbol: button.symbol,
      });
    }
    return id;
  }

  async function soundOf(button: BoardButton): Promise<string | undefined> {
    const recording = button.audio ? media[button.audio] : undefined;
    if (!recording) return undefined;
    const id = `snd-${button.audio}`;
    if (!sounds.has(id)) {
      const bytes = new Uint8Array(await recording.blob.arrayBuffer());
      const type = sniffMedia(bytes, 'sound') ?? 'audio/webm';
      sounds.set(id, {
        id,
        type,
        bytes,
        path: `sounds/${sounds.size}.${EXTENSION[type] ?? 'bin'}`,
      });
    }
    return id;
  }

  const files: Zippable = {};
  for (const boardId of boardIds) {
    const board = library.boards[boardId];
    const used = new Map<string, Record<string, unknown>>();
    for (const id of board.cells.flat()) {
      const button = id ? library.buttons[id] : undefined;
      if (!id || !button || used.has(id)) continue;
      const colors = COLORS[button.wordClass];
      const image = await imageOf(button);
      const sound = await soundOf(button);
      const target = button.opens && boardPath.get(button.opens);
      used.set(id, {
        id,
        label: button.label,
        ...(button.speech ? { vocalization: button.speech } : {}),
        ...(image ? { image_id: image } : {}),
        ...(sound ? { sound_id: sound } : {}),
        background_color: rgb(colors[0]),
        border_color: rgb(colors[1]),
        ...(target
          ? {
              load_board: {
                id: button.opens,
                name: library.boards[button.opens!].name,
                path: target,
              },
            }
          : {}),
        ...(hidden.has(id) ? { hidden: true, ext_curio_hidden: true } : {}),
        ext_curio_id: id,
        ext_curio_word_class: button.wordClass,
      });
    }
    files[boardPath.get(boardId)!] = strToU8(
      JSON.stringify({
        format: 'open-board-0.1',
        id: boardId,
        locale: 'pt',
        name: board.name,
        buttons: [...used.values()],
        grid: {
          rows: ROWS,
          columns: COLUMNS,
          order: board.cells.map((row) => row.map((id) => (id && used.has(id) ? id : null))),
        },
        // os ids de imagem e som valem para o pacote todo; a lista completa fica no manifesto
        images: [...new Set(board.cells.flat())].flatMap((id) => {
          const button = id ? library.buttons[id] : undefined;
          const entry = button && images.get(`img-${button.image}`);
          const symbol = button && images.get(`sym-${button.symbol}`);
          const found = entry || symbol;
          return found ? [describe(found)] : [];
        }),
        sounds: [...new Set(board.cells.flat())].flatMap((id) => {
          const button = id ? library.buttons[id] : undefined;
          const found = button && sounds.get(`snd-${button.audio}`);
          return found ? [describe(found)] : [];
        }),
        ext_curio_home: boardId === library.home,
      }),
    );
  }

  const record = (map: Map<string, Exported>) =>
    Object.fromEntries([...map.values()].map((m) => [m.id, m.path]));
  files['manifest.json'] = strToU8(
    JSON.stringify({
      format: 'open-board-0.1',
      root: boardPath.get(root),
      paths: {
        boards: Object.fromEntries(boardIds.map((id) => [id, boardPath.get(id)])),
        images: record(images),
        sounds: record(sounds),
      },
    }),
  );
  for (const m of [...images.values(), ...sounds.values()]) {
    // fotos e vozes já vêm comprimidas; o desenho (svg) comprime bem
    files[m.path] = [m.bytes, { level: m.type === 'image/svg+xml' ? 6 : 0 }];
  }
  return zipSync(files);
}

function describe(m: Exported) {
  return {
    id: m.id,
    path: m.path,
    content_type: m.type,
    ...(m.symbol ? { ext_curio_symbol: m.symbol, width: 200, height: 200 } : {}),
  };
}

// ---------- ler ----------

type Resolved =
  { kind: 'media'; bytes: Uint8Array; type: string } | { kind: 'symbol'; symbol: string };

type ObfButton = {
  id: string;
  label: string;
  speech?: string;
  image?: Resolved;
  sound?: Resolved;
  hidden: boolean;
  action: boolean;
  link?: { key?: string; external: boolean };
  curioId?: string;
  wordClass?: WordClass;
};

type ObfBoard = {
  key: string;
  name: string;
  rows: number;
  columns: number;
  order: (string | null)[][];
  buttons: Map<string, ObfButton>;
};

export type ObfPackage = {
  root: string;
  boards: Map<string, ObfBoard>;
  /** avisos do que foi ignorado ao ler o arquivo */
  warnings: string[];
  /** pranchas do pacote que a prancha inicial não alcança */
  unreachable: number;
};

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown, max: number) =>
  typeof v === 'string' || typeof v === 'number'
    ? String(v)
        // eslint-disable-next-line no-control-regex
        .replace(/[\u0000-\u001f\u007f]/g, '')
        .trim()
        .slice(0, max)
    : '';

const ZIP_SLICE = 16 * 1024;

/** Descompacta com limite de tamanho sobre o que realmente sai, não só o que o cabeçalho diz. */
function unzipSafely(data: Uint8Array): Map<string, Uint8Array> {
  const out = new Map<string, Uint8Array>();
  let total = 0;
  let count = 0;
  // o fflate captura erros lançados nos callbacks; por isso o erro fica guardado aqui
  let failure: ObfError | undefined;
  const fail = (message?: string) => (failure ??= message ? new ObfError(message) : invalid());
  const unzip = new Unzip();
  unzip.register(UnzipInflate);
  unzip.register(UnzipPassThrough);
  unzip.onfile = (file) => {
    if (failure || file.name.endsWith('/')) return;
    if (++count > OBF_LIMITS.entries) return void fail('O pacote tem arquivos demais.');
    const name = safePath(file.name);
    if (name === null) return void fail('O pacote tem caminhos inválidos.');
    const chunks: Uint8Array[] = [];
    let size = 0;
    file.ondata = (err, chunk, final) => {
      if (failure) return;
      if (err) return void fail();
      size += chunk.length;
      total += chunk.length;
      if (size > Math.max(OBF_LIMITS.media, OBF_LIMITS.json) || total > OBF_LIMITS.total) {
        return void fail('Um arquivo dentro do pacote é grande demais.');
      }
      chunks.push(chunk);
      if (!final) return;
      const joined = new Uint8Array(size);
      let at = 0;
      for (const part of chunks) {
        joined.set(part, at);
        at += part.length;
      }
      out.set(name, joined);
    };
    file.start();
  };
  // em fatias pequenas: cada fatia compactada só pode virar ~16 MB, então um zip
  // malicioso não ocupa a memória antes de o limite ser conferido
  for (let at = 0; at < data.length && !failure; at += ZIP_SLICE) {
    try {
      unzip.push(data.subarray(at, at + ZIP_SLICE), at + ZIP_SLICE >= data.length);
    } catch {
      fail();
    }
  }
  if (failure) throw failure;
  return out;
}

function parseJson(bytes: Uint8Array | undefined): unknown {
  if (!bytes || bytes.length > OBF_LIMITS.json) throw invalid();
  try {
    return JSON.parse(strFromU8(bytes));
  } catch {
    throw invalid();
  }
}

/** Lê um .obf ou .obz. Lança `ObfError` com mensagem clara se não servir. */
export function readObf(data: Uint8Array): ObfPackage {
  if (data.length > OBF_LIMITS.file) {
    throw new ObfError('O arquivo é grande demais (o limite é 25 MB).');
  }
  const warnings: string[] = [];
  const zipped = startsWith(data, [0x50, 0x4b, 0x03, 0x04]);
  let files: Map<string, Uint8Array>;
  let rootKey: string;
  const boardPaths = new Map<string, string>(); // id do manifesto -> caminho

  if (zipped) {
    try {
      files = unzipSafely(data);
    } catch (error) {
      if (error instanceof ObfError) throw error;
      throw invalid();
    }
    const manifestBytes = files.get('manifest.json');
    const obfs = [...files.keys()].filter((name) => name.endsWith('.obf'));
    if (manifestBytes) {
      const manifest = parseJson(manifestBytes);
      if (!isObject(manifest)) throw invalid();
      const root = safePath(manifest.root);
      if (!root || !files.has(root)) throw invalid();
      rootKey = root;
      const boards =
        isObject(manifest.paths) && isObject(manifest.paths.boards) ? manifest.paths.boards : {};
      for (const [id, path] of Object.entries(boards)) {
        const safe = safePath(path);
        if (safe) boardPaths.set(id, safe);
      }
    } else if (obfs.length === 1) {
      rootKey = obfs[0];
    } else {
      throw new ObfError('O pacote tem várias pranchas e não tem o manifest.json.');
    }
  } else {
    files = new Map([['board.obf', data]]);
    rootKey = 'board.obf';
  }

  const boards = new Map<string, ObfBoard>();
  const fileCache = new Map<string, Uint8Array | undefined>();

  function resolveMedia(record: unknown, kind: Kind, knownImages: boolean): Resolved | undefined {
    if (!isObject(record)) return undefined;
    if (knownImages && typeof record.ext_curio_symbol === 'string') {
      return { kind: 'symbol', symbol: record.ext_curio_symbol };
    }
    let bytes: Uint8Array | undefined;
    if (typeof record.data === 'string') {
      const match = /^data:[\w.+/-]+(?:;[\w=.+-]+)*;base64,([A-Za-z0-9+/=\s]*)$/.exec(record.data);
      if (!match || match[1].length > OBF_LIMITS.media * 1.4) {
        warnings.push('Uma imagem ou som embutido foi ignorado.');
        return undefined;
      }
      try {
        bytes = Uint8Array.from(atob(match[1].replace(/\s/g, '')), (c) => c.charCodeAt(0));
      } catch {
        return undefined;
      }
    } else if (record.path !== undefined) {
      const path = safePath(record.path);
      if (!path) {
        warnings.push('Um caminho de imagem ou som fora do pacote foi ignorado.');
        return undefined;
      }
      if (!fileCache.has(path)) fileCache.set(path, files.get(path));
      bytes = fileCache.get(path);
    } else {
      // url e data_url são endereços de fora: nunca são carregados
      if (typeof record.url === 'string' || typeof record.data_url === 'string') {
        warnings.push('Imagens e sons que ficam na internet não foram carregados.');
      }
      return undefined;
    }
    if (!bytes || bytes.length > OBF_LIMITS.media) return undefined;
    const type = sniffMedia(bytes, kind);
    if (!type) {
      warnings.push('Um arquivo de imagem ou som de tipo não aceito foi ignorado.');
      return undefined;
    }
    return { kind: 'media', bytes, type };
  }

  function loadBoard(key: string): void {
    if (boards.has(key) || boards.size >= OBF_LIMITS.boards) return;
    const raw = parseJson(files.get(key));
    if (!isObject(raw) || typeof raw.format !== 'string' || !raw.format.startsWith('open-board')) {
      throw invalid();
    }
    if (!Array.isArray(raw.buttons) || !isObject(raw.grid) || !Array.isArray(raw.grid.order)) {
      throw invalid();
    }
    const rows = Number(raw.grid.rows);
    const columns = Number(raw.grid.columns);
    if (!Number.isInteger(rows) || !Number.isInteger(columns) || rows < 1 || columns < 1) {
      throw invalid();
    }
    if (rows > 50 || columns > 50 || raw.buttons.length > OBF_LIMITS.buttonsPerBoard) {
      throw new ObfError('Uma prancha do arquivo é grande demais.');
    }
    const images = new Map<string, Resolved | undefined>();
    for (const record of Array.isArray(raw.images) ? raw.images : []) {
      if (isObject(record)) images.set(text(record.id, 80), resolveMedia(record, 'image', true));
    }
    const sounds = new Map<string, Resolved | undefined>();
    for (const record of Array.isArray(raw.sounds) ? raw.sounds : []) {
      if (isObject(record)) sounds.set(text(record.id, 80), resolveMedia(record, 'sound', false));
    }
    const buttons = new Map<string, ObfButton>();
    for (const b of raw.buttons) {
      if (!isObject(b)) continue;
      const id = text(b.id, 80);
      if (!id) continue;
      const load = isObject(b.load_board) ? b.load_board : undefined;
      let link: ObfButton['link'];
      if (load) {
        const path = safePath(load.path);
        const byId = load.id !== undefined ? boardPaths.get(text(load.id, 80)) : undefined;
        const target = path ?? byId;
        link = target && files.has(target) ? { key: target, external: false } : { external: true };
      }
      const word = text(b.ext_curio_word_class, 20);
      buttons.set(id, {
        id,
        label: text(b.label, 60),
        speech: text(b.vocalization, 120) || undefined,
        image: images.get(text(b.image_id, 80)),
        sound: sounds.get(text(b.sound_id, 80)),
        hidden: b.hidden === true || b.ext_curio_hidden === true,
        action: typeof b.action === 'string' || (Array.isArray(b.actions) && b.actions.length > 0),
        link,
        curioId: text(b.ext_curio_id, 80) || undefined,
        wordClass:
          WORD_CLASSES.some((c) => c.id === word) || word === 'folder'
            ? (word as WordClass)
            : undefined,
      });
    }
    const order = (raw.grid.order as unknown[])
      .slice(0, 50)
      .map((row) =>
        (Array.isArray(row) ? row : [])
          .slice(0, 50)
          .map((cell) => (cell === null || cell === undefined ? null : text(cell, 80) || null)),
      );
    boards.set(key, {
      key,
      name: text(raw.name, 40) || 'Pasta importada',
      rows,
      columns,
      order,
      buttons,
    });
    for (const button of buttons.values()) if (button.link?.key) loadBoard(button.link.key);
  }

  loadBoard(rootKey);
  return {
    root: rootKey,
    boards,
    warnings: [...new Set(warnings)],
    unreachable: [...files.keys()].filter((name) => name.endsWith('.obf')).length - boards.size,
  };
}

// ---------- importar ----------

export type LeftOut = { label: string; board: string; reason: string };

export type ImportResult = {
  library: Library;
  media: Media[];
  report: {
    boards: number;
    buttons: number;
    leftOut: LeftOut[];
    warnings: string[];
    unreachable: number;
    /** a grade de alguma prancha não é 6 × 3 */
    otherGrid: boolean;
  };
};

type ImportOptions = {
  /** prancha onde a pasta nova vai ficar */
  host: string;
  /** nomes de desenho que o Curió conhece */
  knownSymbols: ReadonlySet<string>;
  /** gera ids (injetável para testes) */
  newId?: () => string;
};

/**
 * Põe o conteúdo do arquivo numa pasta nova, sem sobrescrever nem empurrar nada.
 * O que não cabe (grade maior, nível de pasta demais, ações que o Curió não tem,
 * links para a internet) fica de fora e entra no relatório.
 */
export function importPackage(
  library: Library,
  pkg: ObfPackage,
  { host, knownSymbols, newId = () => crypto.randomUUID().slice(0, 8) }: ImportOptions,
): ImportResult {
  const blocker = folderBlocker(library, host);
  if (blocker) throw new ObfError(blocker);
  const slot = firstFree(library, host);
  if (slot < 0) throw new ObfError('Essa pasta está cheia. Escolha outra.');

  const tag = newId();
  const leftOut: LeftOut[] = [];
  const mediaOut: Media[] = [];
  const mediaIds = new Map<Uint8Array, string>();
  const idFor = new Map<string, string>();
  let counter = 0;
  const idOf = (key: string) => {
    if (!idFor.has(key)) idFor.set(key, `imp-${tag}-${counter++}`);
    return idFor.get(key)!;
  };

  // pranchas que cabem nos níveis de pasta, em largura a partir da raiz
  const hostDepth = depthOf(library, host);
  const level = new Map<string, number>([[pkg.root, hostDepth + 1]]);
  const queue = [pkg.root];
  for (let i = 0; i < queue.length; i++) {
    const board = pkg.boards.get(queue[i])!;
    for (const button of board.buttons.values()) {
      const key = button.link?.key;
      if (key && !level.has(key)) {
        level.set(key, level.get(queue[i])! + 1);
        queue.push(key);
      }
    }
  }
  const included = new Map([...level].filter(([, depth]) => depth <= MAX_FOLDER_DEPTH));
  const boardIdOf = new Map([...included.keys()].map((key, i) => [key, `imp-${tag}-p${i}`]));

  const buttons: Record<string, BoardButton> = {};
  const boards: Library['boards'] = {};
  const hidden: string[] = [];
  let otherGrid = false;

  const mediaFor = (resolved: Resolved | undefined, field: 'image' | 'audio') => {
    if (!resolved) return {};
    if (resolved.kind === 'symbol') {
      return field === 'image' && knownSymbols.has(resolved.symbol)
        ? { symbol: resolved.symbol }
        : {};
    }
    if (!mediaIds.has(resolved.bytes)) {
      const id = `${field}-${newId()}${newId()}`;
      mediaIds.set(resolved.bytes, id);
      mediaOut.push({ id, blob: new Blob([resolved.bytes as BlobPart], { type: resolved.type }) });
    }
    return { [field]: mediaIds.get(resolved.bytes) };
  };

  for (const [key, boardId] of boardIdOf) {
    const board = pkg.boards.get(key)!;
    if (board.rows !== ROWS || board.columns !== COLUMNS) otherGrid = true;
    const cells: (string | null)[][] = Array.from({ length: ROWS }, () =>
      Array(COLUMNS).fill(null),
    );
    board.order.forEach((row, r) =>
      row.forEach((cellId, c) => {
        const source = cellId ? board.buttons.get(cellId) : undefined;
        if (!cellId || !source) return;
        const label = source.label || '(sem nome)';
        const out = (reason: string) => leftOut.push({ label, board: board.name, reason });
        if (r >= ROWS || c >= COLUMNS) return out('não cabe na grade de 6 × 3');
        if (source.action) return out('é uma ação que o Curió não tem');
        if (!source.label && !source.image) return;
        let folder: string | undefined;
        if (source.link) {
          if (source.link.external || !source.link.key) return out('abre uma página da internet');
          folder = boardIdOf.get(source.link.key);
          if (!folder) return out('a pasta passa do segundo nível');
        }
        const id = idOf(source.curioId ?? `${key}:${source.id}`);
        if (!buttons[id]) {
          const picture = mediaFor(source.image, 'image') as { symbol?: string; image?: string };
          buttons[id] = {
            id,
            label: source.label || '(sem nome)',
            symbol: picture.symbol ?? 'curio',
            wordClass: folder
              ? 'folder'
              : source.wordClass && source.wordClass !== 'folder'
                ? source.wordClass
                : 'noun',
            ...(source.speech && source.speech !== source.label ? { speech: source.speech } : {}),
            ...(folder ? { opens: folder } : {}),
            ...(picture.image ? { image: picture.image } : {}),
            ...(mediaFor(source.sound, 'audio') as { audio?: string }),
          };
          if (source.hidden) hidden.push(id);
        }
        cells[r][c] = id;
      }),
    );
    boards[boardId] = { id: boardId, name: board.name, cells };
  }

  // a pasta nova, no primeiro espaço vazio da pasta escolhida
  const rootBoard = pkg.boards.get(pkg.root)!;
  const folderId = `pasta-imp-${tag}`;
  const hostCells = library.boards[host].cells.flat();
  hostCells[slot] = folderId;
  const next: Library = {
    ...library,
    buttons: {
      ...library.buttons,
      ...buttons,
      [folderId]: {
        id: folderId,
        label: rootBoard.name.toLocaleLowerCase('pt-BR'),
        symbol: 'mais-coisas',
        wordClass: 'folder',
        opens: boardIdOf.get(pkg.root)!,
      },
    },
    boards: {
      ...library.boards,
      ...boards,
      [host]: {
        ...library.boards[host],
        cells: Array.from({ length: ROWS }, (_, r) =>
          hostCells.slice(r * COLUMNS, (r + 1) * COLUMNS),
        ),
      },
    },
    hidden: [...library.hidden, ...hidden],
  };
  if (!parseLibrary(JSON.parse(JSON.stringify(next)))) throw invalid();
  return {
    library: next,
    media: mediaOut,
    report: {
      boards: boardIdOf.size,
      buttons: Object.keys(buttons).length,
      leftOut,
      warnings: pkg.warnings,
      unreachable: pkg.unreachable,
      otherGrid,
    },
  };
}
