import { readFileSync, readdirSync } from 'node:fs';
import { strToU8, zipSync } from 'fflate';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  exportObz,
  importPackage,
  OBF_LIMITS,
  ObfError,
  readObf,
  safePath,
  sniffMedia,
} from '../../src/data/obf';
import {
  createFolder,
  defaultLibrary,
  parseLibrary,
  removeButton,
  saveButton,
  toggleHidden,
} from '../../src/data/library';
import { addPack, PACKS } from '../../src/data/packs';

const symbols = new Set(readdirSync('public/symbols').map((f) => f.replace('.svg', '')));
const loadSymbol = async (symbol: string) =>
  symbols.has(symbol) ? new Uint8Array(readFileSync(`public/symbols/${symbol}.svg`)) : undefined;

const png = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4, 5, 6, 7, 8,
]);
const webm = new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0]);
let counter = 0;
const newId = () => String(counter++).padStart(4, '0');

/** Prancha com espaço livre na inicial, para receber uma pasta importada. */
const withRoom = () => removeButton(defaultLibrary('all'), 'mamae');

function family() {
  let lib = defaultLibrary('all');
  lib = createFolder(
    lib,
    { boardId: 'comidas', index: 16 },
    { id: 'doces', label: 'doces', symbol: 'comidas' },
  );
  lib = saveButton(
    lib,
    {
      id: 'custom-1',
      label: 'brigadeiro',
      speech: 'brigadeiro de panela',
      symbol: 'curio',
      wordClass: 'noun',
      image: 'image-1',
      audio: 'audio-1',
    },
    'doces',
    2,
  );
  return toggleHidden(lib, 'banana');
}
const media = {
  'image-1': { blob: new Blob([png], { type: 'image/png' }) },
  'audio-1': { blob: new Blob([webm], { type: 'audio/webm' }) },
};

afterEach(() => vi.unstubAllGlobals());

describe('exportar e importar OBZ', () => {
  it('o que o Curió exporta, ele importa sem perda', async () => {
    const lib = family();
    const obz = await exportObz(lib, media, { root: 'comidas', loadSymbol });
    const pkg = readObf(obz);
    const target = removeButton(lib, 'mamae');
    const result = importPackage(target, pkg, { host: 'inicio', knownSymbols: symbols, newId });
    expect(result.report.leftOut).toEqual([]);
    expect(result.report.boards).toBe(2);

    const folder =
      result.library.buttons[
        result.library.boards.inicio.cells.flat().find((id) => id?.startsWith('pasta-imp-'))!
      ];
    expect(folder.label).toBe('comidas');
    const imported = result.library.boards[folder.opens!];
    const original = lib.boards.comidas;
    // mesmas posições, nomes, classes, textos falados, desenhos e escondidas
    original.cells.flat().forEach((id, i) => {
      const copy = imported.cells.flat()[i];
      if (id === null) return expect(copy).toBeNull();
      const a = lib.buttons[id];
      const b = result.library.buttons[copy!];
      expect({ ...b, id: '', image: undefined, audio: undefined, opens: undefined }).toEqual({
        ...a,
        id: '',
        image: undefined,
        audio: undefined,
        opens: undefined,
      });
      expect(result.library.hidden.includes(copy!)).toBe(lib.hidden.includes(id));
      expect(Boolean(b.opens)).toBe(Boolean(a.opens));
    });
    // a subpasta e a figura com foto e voz vêm juntas
    const sub =
      result.library.buttons[
        imported.cells.flat().find((id) => id && result.library.buttons[id].label === 'doces')!
      ];
    const subBoard = result.library.boards[sub.opens!];
    const brigadeiro =
      result.library.buttons[
        subBoard.cells.flat().find((id) => id && result.library.buttons[id].label === 'brigadeiro')!
      ];
    expect(brigadeiro.speech).toBe('brigadeiro de panela');
    expect(result.media).toHaveLength(2);
    const photo = result.media.find((m) => m.id === brigadeiro.image)!;
    const voice = result.media.find((m) => m.id === brigadeiro.audio)!;
    expect(new Uint8Array(await photo.blob.arrayBuffer())).toEqual(png);
    expect(new Uint8Array(await voice.blob.arrayBuffer())).toEqual(webm);
    expect(parseLibrary(JSON.parse(JSON.stringify(result.library)))).not.toBeNull();
  });

  it('o núcleo continua único dentro do que foi importado', async () => {
    const lib = family();
    const result = importPackage(
      removeButton(lib, 'mamae'),
      readObf(await exportObz(lib, media, { root: 'comidas', loadSymbol })),
      { host: 'inicio', knownSymbols: symbols, newId },
    );
    const quero = Object.values(result.library.buttons).filter(
      (b) => b.label === 'quero' && b.id.startsWith('imp-'),
    );
    expect(quero).toHaveLength(1);
  });

  it('sempre entra como pasta nova, sem mexer em nada que existia', async () => {
    const lib = withRoom();
    const obz = await exportObz(lib, {}, { loadSymbol });
    const result = importPackage(lib, readObf(obz), {
      host: 'inicio',
      knownSymbols: symbols,
      newId,
    });
    for (const [id, board] of Object.entries(lib.boards)) {
      board.cells.flat().forEach((cell, i) => {
        if (cell) expect(result.library.boards[id].cells.flat()[i]).toBe(cell);
      });
    }
    expect(result.library.hidden).toEqual(expect.arrayContaining(lib.hidden));
    expect(Object.keys(result.library.boards).length).toBeGreaterThan(
      Object.keys(lib.boards).length,
    );
    expect(Object.keys(lib.buttons).every((id) => result.library.buttons[id])).toBe(true);
  });

  it('pasta que passa do segundo nível fica de fora, com aviso', async () => {
    const lib = addPack(withRoom(), PACKS[0]);
    const result = importPackage(lib, readObf(await exportObz(lib, {}, { loadSymbol })), {
      host: 'inicio',
      knownSymbols: symbols,
      newId,
    });
    expect(result.report.leftOut.map((l) => l.reason)).toContain('a pasta passa do segundo nível');
    expect(parseLibrary(JSON.parse(JSON.stringify(result.library)))).not.toBeNull();
  });

  it('o arquivo segue a especificação: manifest, grade e caminhos dentro do pacote', async () => {
    const files = Object.fromEntries(
      Object.entries(
        (await import('fflate')).unzipSync(await exportObz(family(), media, { loadSymbol })),
      ).map(([name, bytes]) => [name, bytes]),
    );
    const { strFromU8 } = await import('fflate');
    const manifest = JSON.parse(strFromU8(files['manifest.json']));
    expect(manifest.format).toBe('open-board-0.1');
    expect(files[manifest.root]).toBeDefined();
    for (const path of Object.values<string>({
      ...manifest.paths.boards,
      ...manifest.paths.images,
      ...manifest.paths.sounds,
    })) {
      expect(files[path], path).toBeDefined();
      expect(safePath(path)).toBe(path);
    }
    const board = JSON.parse(strFromU8(files[manifest.root]));
    expect(board.grid).toMatchObject({ rows: 3, columns: 6 });
    expect(board.grid.order).toHaveLength(3);
    expect(board.buttons.every((b: { id: unknown }) => typeof b.id === 'string')).toBe(true);
  });
});

describe('grade diferente de 6 × 3', () => {
  const board = (rows: number, columns: number, extra: object = {}) => ({
    format: 'open-board-0.1',
    id: '1',
    name: 'Casa',
    buttons: [
      { id: '1', label: 'mesa' },
      { id: '2', label: 'cama' },
      { id: 3, label: 'sofá' },
    ],
    grid: {
      rows,
      columns,
      order: Array.from({ length: rows }, (_, r) =>
        Array.from({ length: columns }, (_, c) => (r === 0 ? (['1', '2', 3][c] ?? null) : null)),
      ),
    },
    ...extra,
  });
  const obf = (b: object) => strToU8(JSON.stringify(b));

  it('grade menor: mantém as posições e avisa que a grade é outra', () => {
    const result = importPackage(withRoom(), readObf(obf(board(2, 3))), {
      host: 'inicio',
      knownSymbols: symbols,
      newId,
    });
    expect(result.report.otherGrid).toBe(true);
    expect(result.report.leftOut).toEqual([]);
    const folder = Object.values(result.library.buttons).find((b) =>
      b.id.startsWith('pasta-imp-'),
    )!;
    const labels = result.library.boards[folder.opens!].cells[0].map((id) =>
      id ? result.library.buttons[id].label : null,
    );
    expect(labels).toEqual(['mesa', 'cama', 'sofá', null, null, null]);
  });

  it('grade maior: o que não cabe fica de fora e é listado', () => {
    const big = board(4, 8);
    big.grid.order[0] = ['1', '2', '3', null, null, null, '1', '2'];
    big.grid.order[3][0] = '1';
    const result = importPackage(withRoom(), readObf(obf(big)), {
      host: 'inicio',
      knownSymbols: symbols,
      newId,
    });
    expect(result.report.otherGrid).toBe(true);
    expect(result.report.leftOut.map((l) => l.label)).toEqual(['mesa', 'cama', 'mesa']);
    expect(result.report.leftOut[0].reason).toMatch(/6 × 3/);
  });

  it('ações que o Curió não tem e links da internet ficam de fora', () => {
    const b = board(1, 3);
    b.buttons = [
      { id: '1', label: 'limpar', action: ':clear' } as never,
      { id: '2', label: 'site', load_board: { url: 'http://exemplo.com/x' } } as never,
      { id: '3', label: 'ok' },
    ];
    const result = importPackage(withRoom(), readObf(obf(b)), {
      host: 'inicio',
      knownSymbols: symbols,
      newId,
    });
    expect(result.report.leftOut.map((l) => l.label)).toEqual(['limpar', 'site']);
    expect(result.report.buttons).toBe(1);
  });
});

describe('arquivo não confiável', () => {
  const obf = (extra: object = {}) =>
    strToU8(
      JSON.stringify({
        format: 'open-board-0.1',
        id: '1',
        name: 'x',
        buttons: [{ id: '1', label: 'a', image_id: 'i' }],
        grid: { rows: 1, columns: 1, order: [['1']] },
        ...extra,
      }),
    );

  it('recusa o que não é prancha', () => {
    expect(() => readObf(strToU8('olá'))).toThrow(ObfError);
    expect(() => readObf(strToU8('{"a":1}'))).toThrow(/não é uma prancha/);
    expect(() => readObf(new Uint8Array([0x50, 0x4b, 0x03, 0x04, 1, 2, 3]))).toThrow(ObfError);
  });

  it('recusa arquivo grande demais, antes de abrir', () => {
    expect(() => readObf(new Uint8Array(OBF_LIMITS.file + 1))).toThrow(/grande demais/);
  });

  it('recusa zip que descompacta em tamanho absurdo', () => {
    const bomb = zipSync({ 'manifest.json': [new Uint8Array(OBF_LIMITS.total + 1), { level: 9 }] });
    expect(bomb.length).toBeLessThan(OBF_LIMITS.file);
    expect(() => readObf(bomb)).toThrow(/grande demais/);
  });

  it('recusa caminho fora do pacote no zip e no manifesto', () => {
    expect(() => readObf(zipSync({ '../fora.obf': obf() }))).toThrow(/caminhos inválidos/);
    expect(() => readObf(zipSync({ '/abs.obf': obf() }))).toThrow(/caminhos inválidos/);
    const manifest = strToU8(
      JSON.stringify({ format: 'open-board-0.1', root: '../x.obf', paths: {} }),
    );
    expect(() => readObf(zipSync({ 'manifest.json': manifest, 'a.obf': obf() }))).toThrow(ObfError);
    for (const bad of ['../a', 'a/../b', '/a', 'a\\b', 'http://x/y', 'C:/a', '', 'a//b']) {
      expect(safePath(bad), bad).toBeNull();
    }
    expect(safePath('boards/1.obf')).toBe('boards/1.obf');
  });

  it('ignora caminho de imagem fora do pacote e URL externa, sem carregar nada', () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const outside = readObf(
      zipSync({
        'a.obf': obf({
          images: [{ id: 'i', path: '../../etc/passwd', content_type: 'image/png' }],
        }),
      }),
    );
    expect(outside.boards.get('a.obf')!.buttons.get('1')!.image).toBeUndefined();
    expect(outside.warnings.join()).toMatch(/fora do pacote/);
    const remote = readObf(obf({ images: [{ id: 'i', url: 'http://exemplo.com/a.png' }] }));
    expect(remote.boards.get('board.obf')!.buttons.get('1')!.image).toBeUndefined();
    expect(remote.warnings.join()).toMatch(/internet/);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('valida o tipo de mídia pelo conteúdo, não pelo que o arquivo diz', () => {
    const fake = readObf(
      zipSync({
        'a.obf': obf({ images: [{ id: 'i', path: 'x.png', content_type: 'image/png' }] }),
        'x.png': strToU8('isto não é uma imagem de verdade'),
      }),
    );
    expect(fake.boards.get('a.obf')!.buttons.get('1')!.image).toBeUndefined();
    expect(fake.warnings.join()).toMatch(/tipo não aceito/);
    const ok = readObf(
      zipSync({
        'a.obf': obf({ images: [{ id: 'i', path: 'x.png', content_type: 'text/html' }] }),
        'x.png': png,
      }),
    );
    expect(ok.boards.get('a.obf')!.buttons.get('1')!.image).toMatchObject({ type: 'image/png' });
    // imagem embutida em data URI
    const inline = readObf(
      obf({
        images: [{ id: 'i', data: `data:image/png;base64,${btoa(String.fromCharCode(...png))}` }],
      }),
    );
    expect(inline.boards.get('board.obf')!.buttons.get('1')!.image).toMatchObject({
      type: 'image/png',
    });
  });

  it('recusa desenho svg com código', () => {
    const svg = (body: string) =>
      strToU8(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10">${body}</svg>`);
    expect(sniffMedia(svg('<circle r="3"/>'), 'image')).toBe('image/svg+xml');
    expect(sniffMedia(svg('<script>alert(1)</script>'), 'image')).toBeNull();
    expect(sniffMedia(svg('<circle onclick="x()" r="3"/>'), 'image')).toBeNull();
    expect(sniffMedia(svg('<image href="http://x/y.png"/>'), 'image')).toBeNull();
    expect(sniffMedia(strToU8('<html><svg></svg>'), 'image')).toBeNull();
  });

  it('mídia grande demais é ignorada', () => {
    const big = new Uint8Array(OBF_LIMITS.media + 1);
    big.set(png);
    expect(() =>
      readObf(
        zipSync({
          'a.obf': obf({ images: [{ id: 'i', path: 'x.png' }] }),
          'x.png': [big, { level: 0 }],
        }),
      ),
    ).toThrow(/grande demais/);
  });

  it('pacote com várias pranchas pede o manifesto', () => {
    expect(() => readObf(zipSync({ 'a.obf': obf(), 'b.obf': obf() }))).toThrow(/manifest/);
  });

  it('o aviso sobre dados da criança fica no texto da tela de troca', () => {
    expect(readFileSync('src/adult/ExchangePage.tsx', 'utf8')).toMatch(/dados da criança/);
  });
});
