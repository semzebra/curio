import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { decodeBackup, encodeBackup } from '../../src/data/backup';
import { defaultLibrary, parseLibrary, sharedIds, visibleCells } from '../../src/data/library';
import { addPack, packStatus, PACKS } from '../../src/data/packs';
import { DEFAULT_ROUTINE } from '../../src/data/routine';
import { DEFAULT_SETTINGS } from '../../src/data/settings';

const library = () => defaultLibrary('all');
const [animais, escola] = PACKS;

describe('pacotes de tema', () => {
  it('são dois, com até 12 palavras, ids únicos e desenhos que existem', () => {
    expect(PACKS.map((p) => p.id)).toEqual(['animais', 'escola']);
    for (const pack of PACKS) {
      expect(pack.words.length).toBeLessThanOrEqual(12);
      expect(new Set(pack.words.map((w) => w.id)).size).toBe(pack.words.length);
      expect(pack.reviewed).toBe(false);
      for (const symbol of [pack.symbol, ...pack.words.map((w) => w.symbol)]) {
        expect(existsSync(`public/symbols/${symbol}.svg`), symbol).toBe(true);
      }
    }
  });

  it('entram dentro de Mais coisas, com as figuras escondidas e a pasta visível', () => {
    const lib = addPack(library(), animais);
    expect(lib.boards['mais-coisas'].cells.flat()).toContain('pasta-pack-animais');
    expect(lib.hidden).not.toContain('pasta-pack-animais');
    const ids = lib.boards['pack-animais'].cells.flat().filter((id) => id?.startsWith('pack-'));
    expect(ids).toHaveLength(12);
    for (const id of ids) expect(lib.hidden).toContain(id);
    expect(visibleCells(lib, 'pack-animais').filter((b) => b && b.id.startsWith('pack-'))).toEqual(
      [],
    );
    expect(parseLibrary(JSON.parse(JSON.stringify(lib)))).not.toBeNull();
  });

  it('não mexe em nada que já existia', () => {
    const before = library();
    const after = addPack(before, escola);
    for (const [id, board] of Object.entries(before.boards)) {
      board.cells.flat().forEach((cell, i) => {
        if (cell) expect(after.boards[id].cells.flat()[i]).toBe(cell);
      });
    }
    expect(after.hidden.filter((id) => before.hidden.includes(id))).toEqual(before.hidden);
    // o núcleo da pasta nova fica onde está nas outras
    expect(sharedIds(after).size).toBe(sharedIds(before).size);
  });

  it('adicionar duas vezes não duplica', () => {
    const once = addPack(library(), animais);
    const twice = addPack(once, animais);
    expect(twice).toEqual(once);
    expect(packStatus(twice, animais)).toMatchObject({ folder: true, present: 12, total: 12 });
  });

  it('só entra o que falta, sem tomar o lugar de outra figura', () => {
    const once = addPack(library(), escola);
    const moved = structuredClone(once);
    // a família tirou "cola": ao adicionar de novo, só ela volta
    delete moved.buttons['pack-escola-cola'];
    moved.boards['pack-escola'].cells = moved.boards['pack-escola'].cells.map((row) =>
      row.map((c) => (c === 'pack-escola-cola' ? null : c)),
    );
    const again = addPack(moved, escola);
    expect(Object.keys(again.buttons).filter((id) => id.startsWith('pack-escola-'))).toHaveLength(
      12,
    );
    expect(again.boards['pack-escola'].cells.flat().filter(Boolean)).toHaveLength(18);
  });

  it('sem Mais coisas não faz nada', () => {
    const lib = library();
    delete lib.boards['mais-coisas'];
    expect(addPack(lib, animais)).toBe(lib);
    expect(packStatus(lib, animais).ready).toBe(false);
  });

  it('os dois juntos cabem em Mais coisas, e a cópia de segurança leva tudo', async () => {
    const lib = addPack(addPack(library(), animais), escola);
    const text = await encodeBackup(lib, DEFAULT_SETTINGS, [], 1, DEFAULT_ROUTINE);
    expect(decodeBackup(text).library).toEqual(lib);
  });
});
