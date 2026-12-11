import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, parseSettings } from '../../src/data/settings';
import { defaultLibrary, visibleCells } from '../../src/data/library';
import { vocabulary } from '../../src/data/vocabulary';
import { createTapFilter } from '../../src/input/tapFilter';

const boards = Object.values(vocabulary.boards);
const CORE = ['eu', 'quero', 'mais', 'ajuda', 'sim', 'nao'];

describe('vocabulário', () => {
  it('toda prancha é 3 × 6 e só usa botões que existem', () => {
    for (const board of boards) {
      expect(board.cells.map((row) => row.length)).toEqual([6, 6, 6]);
      for (const id of board.cells.flat()) {
        if (id) expect(vocabulary.buttons[id], `${board.id}: ${id}`).toBeDefined();
      }
    }
  });

  it('todo botão tem ilustração e toda pasta leva a uma prancha', () => {
    for (const button of Object.values(vocabulary.buttons)) {
      expect(existsSync(`public/symbols/${button.symbol}.svg`), button.symbol).toBe(true);
      if (button.opens) expect(vocabulary.boards[button.opens], button.opens).toBeDefined();
    }
  });

  it('o núcleo fica na mesma posição em todas as pranchas', () => {
    const positions = (cells: (string | null)[][]) => CORE.map((id) => cells.flat().indexOf(id));
    const home = positions(vocabulary.boards.inicio.cells);
    for (const board of boards) expect(positions(board.cells), board.id).toEqual(home);
  });

  it('o começo esconde sem mover ninguém', () => {
    const all = visibleCells(defaultLibrary('all'), 'inicio');
    const start = visibleCells(defaultLibrary('start'), 'inicio');
    expect(start).toHaveLength(18);
    expect(start.filter(Boolean)).toHaveLength(9);
    start.forEach((button, i) => {
      if (button) expect(button).toEqual(all[i]);
    });
  });

  it('no começo, o núcleo escondido continua escondido dentro da pasta', () => {
    const ids = visibleCells(defaultLibrary('start'), 'comidas').map((b) => b?.id);
    expect(ids).not.toContain('eu');
    expect(ids).toContain('quero');
    expect(ids).toContain('banana');
  });
});

describe('toques', () => {
  it('ignora repetição na mesma figura, mas não em outra', () => {
    let time = 1000;
    const filter = createTapFilter(() => time);
    expect(filter.accept('a', 500)).toBe(true);
    time += 200;
    expect(filter.accept('a', 500)).toBe(false);
    expect(filter.accept('b', 500)).toBe(true);
    time += 400;
    expect(filter.accept('a', 500)).toBe(true);
  });

  it('descansa um instante depois de trocar de prancha', () => {
    let time = 1000;
    const filter = createTapFilter(() => time);
    filter.pause(500);
    expect(filter.accept('a', 500)).toBe(false);
    time += 500;
    expect(filter.accept('a', 500)).toBe(true);
  });
});

describe('ajustes salvos', () => {
  it('usa o padrão quando o dado está corrompido ou estranho', () => {
    expect(parseSettings('{{{')).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings('null')).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings('{"rate":99,"pin":"12","holdMs":5}')).toEqual(DEFAULT_SETTINGS);
  });

  it('mantém valores válidos', () => {
    const saved = { ...DEFAULT_SETTINGS, pin: '1234', holdMs: 400, repeatMs: 0 };
    expect(parseSettings(JSON.stringify(saved))).toEqual(saved);
  });
});
