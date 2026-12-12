import { describe, expect, it } from 'vitest';
import { findRounds } from '../../src/activities/rounds';
import { decodeBackup, encodeBackup } from '../../src/data/backup';
import {
  canRemove,
  defaultLibrary,
  parseLibrary,
  removeButton,
  saveButton,
  sharedIds,
  swapCells,
  toggleHidden,
  visibleCells,
} from '../../src/data/library';
import { folderPictures } from '../../src/data/pictures';
import { parseRoutine, DEFAULT_ROUTINE } from '../../src/data/routine';
import { DEFAULT_SETTINGS } from '../../src/data/settings';
import { groupUtterances } from '../../src/speech/say';

const library = () => defaultLibrary('all');
const position = (lib: ReturnType<typeof library>, board: string, id: string) =>
  lib.boards[board].cells.flat().indexOf(id);

describe('edição da prancha', () => {
  it('esconder e mostrar não move ninguém', () => {
    const before = library();
    const after = toggleHidden(before, 'quero');
    expect(visibleCells(after, 'inicio')[1]).toBeNull();
    expect(after.boards).toEqual(before.boards);
    expect(toggleHidden(after, 'quero').hidden).toEqual([]);
  });

  it('mover uma palavra do núcleo vale para todas as pranchas', () => {
    const moved = swapCells(library(), 'inicio', 1, 4);
    for (const board of Object.keys(moved.boards)) {
      expect(position(moved, board, 'quero'), board).toBe(4);
    }
    expect(sharedIds(moved)).toEqual(new Set(['eu', 'quero', 'mais', 'ajuda', 'sim', 'nao']));
  });

  it('mover dentro de uma pasta não mexe nas outras', () => {
    const before = library();
    const after = swapCells(before, 'comidas', 2, 16);
    expect(position(after, 'comidas', 'agua')).toBe(16);
    expect(after.boards.inicio).toEqual(before.boards.inicio);
  });

  it('cria figura num espaço vazio, edita e tira', () => {
    const button = { id: 'custom-1', label: 'pipoca', symbol: 'curio', wordClass: 'noun' } as const;
    const added = saveButton(library(), button, 'comidas', 16);
    expect(position(added, 'comidas', 'custom-1')).toBe(16);
    const renamed = saveButton(added, { ...button, label: 'milho' }, 'comidas', 16);
    expect(renamed.buttons['custom-1'].label).toBe('milho');
    expect(removeButton(renamed, 'custom-1').buttons['custom-1']).toBeUndefined();
  });

  it('não ocupa espaço já usado nem tira núcleo e pastas', () => {
    const button = { id: 'x', label: 'x', symbol: 'curio', wordClass: 'noun' } as const;
    const base = library();
    expect(saveButton(base, button, 'inicio', 0)).toBe(base);
    expect(canRemove(base, 'quero')).toBe(false);
    expect(canRemove(base, 'pasta-comidas')).toBe(false);
  });

  it('recusa dados estranhos', () => {
    expect(parseLibrary(library())).not.toBeNull();
    expect(parseLibrary(null)).toBeNull();
    const broken = library();
    broken.boards.inicio.cells[0][0] = 'fantasma';
    expect(parseLibrary(broken)).toBeNull();
    const path = library();
    path.buttons.eu.symbol = '../x';
    expect(parseLibrary(path)).toBeNull();
  });
});

describe('cópia de segurança', () => {
  it('leva e traz prancha, ajustes, rotina, foto e voz, sem o código', async () => {
    const lib = library();
    lib.buttons.mamae = { ...lib.buttons.mamae, image: 'image-1', audio: 'audio-1' };
    const media = [
      { id: 'image-1', blob: new Blob([new Uint8Array(70_000).fill(7)], { type: 'image/jpeg' }) },
      { id: 'audio-1', blob: new Blob([new Uint8Array([1, 2, 3])], { type: 'audio/webm' }) },
      { id: 'sobra', blob: new Blob(['x'], { type: 'image/png' }) },
    ];
    const text = await encodeBackup(lib, { ...DEFAULT_SETTINGS, pin: '4321' }, media, 123, {
      ...DEFAULT_ROUTINE,
      first: 'mamae',
    });
    expect(text).not.toContain('4321');
    const backup = decodeBackup(text);
    expect(backup.library).toEqual(lib);
    expect(backup.createdAt).toBe(123);
    expect(backup.routine.first).toBe('mamae');
    expect(backup.media.map((m) => m.id)).toEqual(['image-1', 'audio-1']);
    expect(new Uint8Array(await backup.media[0].blob.arrayBuffer())).toHaveLength(70_000);
  });

  it('explica quando o arquivo não serve', () => {
    expect(() => decodeBackup('oi')).toThrow('não é uma cópia');
    expect(() => decodeBackup('{"app":"outro"}')).toThrow('não é uma cópia');
    expect(() => decodeBackup('{"app":"curio","format":9}')).toThrow('outra versão');
  });
});

describe('fala e atividades', () => {
  it('junta palavras da voz do aparelho e separa gravações', () => {
    expect(
      groupUtterances([
        { text: 'eu' },
        { text: 'quero' },
        { text: 'mamãe', audio: 'blob:1' },
        { text: 'agora' },
      ]),
    ).toEqual([{ text: 'eu quero' }, { text: 'mamãe', audio: 'blob:1' }, { text: 'agora' }]);
  });

  it('o Cadê usa figuras das pastas e sempre inclui a resposta', () => {
    const pool = folderPictures(library(), ['comidas', 'brinquedos']);
    expect(pool.map((p) => p.id)).not.toContain('quero');
    for (const round of findRounds(pool)) {
      expect(new Set(round.options.map((o) => o.id)).size).toBe(3);
      expect(round.options[round.target]).toBeDefined();
    }
  });

  it('rotina estranha volta ao padrão', () => {
    expect(parseRoutine({ timerMinutes: 7, agenda: [1] })).toEqual(DEFAULT_ROUTINE);
  });
});
