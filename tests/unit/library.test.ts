import { describe, expect, it } from 'vitest';
import { findRounds } from '../../src/activities/rounds';
import { decodeBackup, encodeBackup } from '../../src/data/backup';
import {
  boardsWithRoom,
  firstFree,
  normalizeText,
  revealFigure,
  searchLibrary,
  suggestFolder,
  addMoreThings,
  canAddMoreThings,
  moreThingsCandidates,
  showStarter,
  suggestedForMoreThings,
  boardPath,
  boardTree,
  canRemove,
  coreLayout,
  createFolder,
  folderBlocker,
  renameFolder,
  setFolderDrawing,
  defaultLibrary,
  missingOriginals,
  moveBlocker,
  moveButton,
  parseLibrary,
  removeBlocker,
  restoreOriginals,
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

  it('não ocupa espaço já usado', () => {
    const button = { id: 'x', label: 'x', symbol: 'curio', wordClass: 'noun' } as const;
    const base = library();
    expect(saveButton(base, button, 'inicio', 0)).toBe(base);
  });

  it('tira qualquer figura, menos pasta que ainda tem figuras', () => {
    const base = library();
    expect(canRemove(base, 'agua')).toBe(true);
    expect(canRemove(base, 'quero')).toBe(true);
    expect(canRemove(base, 'pasta-comidas')).toBe(false);
    expect(removeBlocker(base, 'pasta-comidas')).toMatch(/Esvazie a pasta/);
    expect(removeButton(base, 'pasta-comidas')).toBe(base);
  });

  it('tirar uma palavra do núcleo tira de todas as pranchas', () => {
    const after = removeButton(library(), 'quero');
    expect(after.buttons.quero).toBeUndefined();
    for (const board of Object.values(after.boards))
      expect(board.cells.flat()).not.toContain('quero');
  });

  it('uma pasta esvaziada pode ser tirada e leva a prancha junto', () => {
    let lib = library();
    for (const id of lib.boards.comidas.cells.flat()) {
      if (id && !sharedIds(lib).has(id)) lib = removeButton(lib, id);
    }
    for (const id of sharedIds(lib)) lib = removeButton(lib, id);
    expect(canRemove(lib, 'pasta-comidas')).toBe(true);
    const after = removeButton(lib, 'pasta-comidas');
    expect(after.boards.comidas).toBeUndefined();
    expect(parseLibrary(after)).not.toBeNull();
  });

  it('traz de volta as figuras originais, cada uma no seu lugar', () => {
    const base = library();
    const gone = removeButton(removeButton(base, 'quero'), 'agua');
    expect(missingOriginals(gone).sort()).toEqual(['agua', 'quero']);
    const back = restoreOriginals(gone);
    expect(missingOriginals(back)).toEqual([]);
    expect(back.boards).toEqual(base.boards);
    expect(parseLibrary(back)).not.toBeNull();
  });

  it('restaurar usa um espaço vazio quando o lugar de antes foi tomado', () => {
    const gone = removeButton(library(), 'agua');
    const slot = position(library(), 'comidas', 'agua');
    const taken = saveButton(
      gone,
      { id: 'custom-1', label: 'pipoca', symbol: 'curio', wordClass: 'noun' },
      'comidas',
      slot,
    );
    const back = restoreOriginals(taken);
    expect(position(back, 'comidas', 'agua')).toBeGreaterThanOrEqual(0);
    expect(position(back, 'comidas', 'agua')).not.toBe(slot);
    expect(position(back, 'comidas', 'custom-1')).toBe(slot);
  });

  it('move uma figura para outra prancha, trocando com quem estava lá', () => {
    let lib = removeButton(library(), 'agua');
    const slot = position(library(), 'comidas', 'agua');
    // 'brinquedos' tem lugar vazio? usa a posição de 'agua' em comidas, agora livre
    const from = { boardId: 'inicio', index: position(lib, 'inicio', 'mamae') };
    const to = { boardId: 'comidas', index: slot };
    expect(moveBlocker(lib, from, to)).toBeNull();
    lib = moveButton(lib, from, to);
    expect(position(lib, 'comidas', 'mamae')).toBe(slot);
    expect(position(lib, 'inicio', 'mamae')).toBe(-1);
    expect(parseLibrary(lib)).not.toBeNull();
  });

  it('núcleo não muda de prancha, mas muda de lugar dentro dela', () => {
    const lib = library();
    const from = { boardId: 'inicio', index: position(lib, 'inicio', 'quero') };
    const to = { boardId: 'comidas', index: position(lib, 'comidas', 'agua') };
    expect(moveBlocker(lib, from, to)).toMatch(/núcleo/);
    expect(moveButton(lib, from, to)).toBe(lib);
    expect(moveBlocker(lib, from, { boardId: 'inicio', index: 5 })).toBeNull();
  });

  it('não coloca o núcleo de outra prancha em troca nem uma pasta dentro dela mesma', () => {
    const lib = library();
    const folder = { boardId: 'inicio', index: position(lib, 'inicio', 'pasta-comidas') };
    expect(moveBlocker(lib, folder, { boardId: 'comidas', index: 16 })).toMatch(/dentro dela/);
    const word = { boardId: 'comidas', index: position(lib, 'comidas', 'agua') };
    const core = { boardId: 'inicio', index: position(lib, 'inicio', 'quero') };
    expect(moveBlocker(lib, word, core)).toMatch(/núcleo/);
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

describe('figuras com desenho novo', () => {
  it('uma prancha salva com o desenho antigo de "barulho" passa a ter o novo', () => {
    const saved = structuredClone(defaultLibrary('all'));
    saved.buttons.barulho = { ...saved.buttons.barulho, symbol: 'fone' };
    expect(parseLibrary(saved)!.buttons.barulho.symbol).toBe('barulho');
  });

  it('se a família pôs uma foto própria, nada muda', () => {
    const saved = structuredClone(defaultLibrary('all'));
    saved.buttons.barulho = { ...saved.buttons.barulho, symbol: 'fone', image: 'foto-1' };
    expect(parseLibrary(saved)!.buttons.barulho.symbol).toBe('fone');
  });
});

describe('pastas da família', () => {
  const at = { boardId: 'comidas', index: 16 };
  const doces = { id: 'doces', label: 'doces', symbol: 'comidas' };

  it('a pasta nova nasce com o núcleo onde ele está nas outras', () => {
    const lib = library();
    const next = createFolder(lib, at, doces);
    const flat = next.boards.doces.cells.flat();
    for (const { index, id } of coreLayout(lib)) expect(flat[index]).toBe(id);
    expect(flat.filter((id) => id !== null)).toHaveLength(coreLayout(lib).length);
    expect(next.boards.comidas.cells.flat()[16]).toBe('pasta-doces');
    expect(next.buttons['pasta-doces']).toMatchObject({ wordClass: 'folder', opens: 'doces' });
    expect(next.boards.doces.name).toBe('Doces');
  });

  it('não mexe nas figuras que já estavam nas pranchas', () => {
    const lib = library();
    const next = createFolder(lib, at, doces);
    for (const id of Object.keys(lib.boards)) {
      const before = lib.boards[id].cells.flat();
      const after = next.boards[id].cells.flat();
      before.forEach((cell, i) => cell && expect(after[i]).toBe(cell));
    }
    expect(next.hidden).toEqual(lib.hidden);
  });

  it('só cria em espaço vazio, com nome, e até o segundo nível', () => {
    const lib = library();
    expect(createFolder(lib, { boardId: 'comidas', index: 2 }, doces)).toBe(lib);
    expect(createFolder(lib, at, { ...doces, label: '  ' })).toBe(lib);
    const level2 = createFolder(lib, at, doces);
    expect(folderBlocker(level2, 'comidas')).toBeNull();
    expect(folderBlocker(level2, 'doces')).not.toBeNull();
    const deeper = createFolder(level2, { boardId: 'doces', index: 2 }, { ...doces, id: 'balas' });
    expect(deeper).toBe(level2);
  });

  it('mostra o caminho e a árvore', () => {
    const lib = createFolder(library(), at, doces);
    expect(boardPath(lib, 'doces').map((s) => s.name)).toEqual(['Início', 'Comidas', 'Doces']);
    expect(boardTree(lib).find((b) => b.id === 'doces')?.depth).toBe(2);
    expect(boardTree(lib).find((b) => b.id === 'comidas')?.depth).toBe(1);
  });

  it('renomeia e troca o desenho sem mover nada', () => {
    const lib = createFolder(library(), at, doces);
    const renamed = renameFolder(lib, 'pasta-doces', 'guloseimas');
    expect(renamed.buttons['pasta-doces'].label).toBe('guloseimas');
    expect(renamed.boards.doces.name).toBe('Guloseimas');
    expect(renamed.boards).toMatchObject({ comidas: lib.boards.comidas });
    const drawn = setFolderDrawing(renamed, 'pasta-doces', { symbol: 'lanche' });
    expect(drawn.buttons['pasta-doces'].symbol).toBe('lanche');
    expect(renameFolder(lib, 'banana', 'x')).toBe(lib);
  });

  it('não deixa mover uma pasta para fundo demais', () => {
    const lib = createFolder(library(), at, doces);
    // "comidas" (com "doces" dentro) não pode entrar numa pasta do primeiro nível
    const blocker = moveBlocker(
      lib,
      { boardId: 'inicio', index: 5 },
      { boardId: 'brinquedos', index: 17 },
    );
    expect(blocker).toMatch(/segundo nível/);
  });

  it('a pasta criada sobrevive à cópia de segurança', async () => {
    const lib = createFolder(library(), at, doces);
    const text = await encodeBackup(lib, DEFAULT_SETTINGS, [], 1, DEFAULT_ROUTINE);
    expect(decodeBackup(text).library.boards.doces).toEqual(lib.boards.doces);
    expect(parseLibrary(JSON.parse(JSON.stringify(lib)))).not.toBeNull();
  });

  it('tirar a pasta vazia leva a prancha junto', () => {
    const lib = createFolder(library(), at, doces);
    const next = removeButton(lib, 'pasta-doces');
    expect(next.boards.doces).toBeUndefined();
    expect(next.buttons['pasta-doces']).toBeUndefined();
  });
});

describe('pasta Mais coisas', () => {
  /** A prancha de quem instalou antes da pasta existir: "dormir" na prancha inicial. */
  const old = () => {
    const lib = library();
    const home = lib.boards.inicio.cells.flat();
    home[16] = 'dormir';
    lib.boards.inicio = {
      ...lib.boards.inicio,
      cells: [home.slice(0, 6), home.slice(6, 12), home.slice(12)],
    };
    delete lib.boards['mais-coisas'];
    delete lib.buttons['pasta-mais-coisas'];
    return lib;
  };

  it('instalação nova: a pasta fica no lugar de "dormir" e "dormir" vai para dentro', () => {
    const lib = library();
    expect(lib.boards.inicio.cells.flat()[16]).toBe('pasta-mais-coisas');
    expect(lib.boards['mais-coisas'].cells.flat()).toContain('dormir');
    expect(lib.boards.inicio.cells.flat()).not.toContain('dormir');
    // o núcleo fica nas mesmas posições da pasta nova
    for (const { index, id } of coreLayout(lib)) {
      expect(lib.boards['mais-coisas'].cells.flat()[index]).toBe(id);
    }
    expect(canAddMoreThings(lib)).toBe(false);
  });

  it('"Só as 9 do começo" esconde a pasta e não move nem duplica nada', () => {
    const lib = library();
    const start = showStarter(lib);
    expect(start.boards).toEqual(lib.boards);
    expect(start.hidden).toContain('pasta-mais-coisas');
    expect(new Set(start.hidden).size).toBe(start.hidden.length);
    expect(visibleCells(start, 'inicio').filter(Boolean)).toHaveLength(9);
    expect(showStarter(start)).toEqual(start);
  });

  it('prancha antiga: nada muda sozinho, e as originais não oferecem a pasta', () => {
    const lib = old();
    expect(parseLibrary(JSON.parse(JSON.stringify(lib)))).toEqual(lib);
    expect(missingOriginals(lib)).toEqual([]);
    expect(restoreOriginals(lib)).toEqual(lib);
    expect(canAddMoreThings(lib)).toBe(true);
  });

  it('prancha antiga: "dormir" tirada volta ao lugar de sempre', () => {
    const lib = removeButton(old(), 'dormir');
    expect(missingOriginals(lib)).toEqual(['dormir']);
    const back = restoreOriginals(lib);
    expect(back.boards.inicio.cells.flat()[16]).toBe('dormir');
    expect(back.boards['mais-coisas']).toBeUndefined();
  });

  it('adicionar à mão leva ao mesmo que a instalação nova, sem mexer no resto', () => {
    const before = old();
    const after = addMoreThings(before, 'dormir');
    expect(after.boards).toEqual(library().boards);
    expect(after.buttons).toEqual(library().buttons);
    // as outras figuras da prancha inicial ficam onde estavam
    before.boards.inicio.cells.flat().forEach((id, i) => {
      if (id !== 'dormir') expect(after.boards.inicio.cells.flat()[i]).toBe(id);
    });
    expect(canAddMoreThings(after)).toBe(false);
    expect(addMoreThings(after, 'mamae')).toBe(after);
  });

  it('nunca sugere nem aceita o núcleo ou uma pasta', () => {
    const lib = old();
    expect(suggestedForMoreThings(lib)).toBe('dormir');
    const options = moreThingsCandidates(lib);
    for (const id of ['quero', 'mais', 'sim', 'pasta-comidas']) expect(options).not.toContain(id);
    expect(addMoreThings(lib, 'quero')).toBe(lib);
    expect(addMoreThings(lib, 'pasta-comidas')).toBe(lib);
    const without = removeButton(lib, 'dormir');
    expect(suggestedForMoreThings(without)).not.toBe('dormir');
    expect(suggestedForMoreThings(without)).toBeDefined();
  });

  it('a pasta herda o estado escondido da figura que saiu', () => {
    const hiddenSleep = toggleHidden(old(), 'dormir');
    const added = addMoreThings(hiddenSleep, 'dormir');
    expect(added.hidden).toContain('pasta-mais-coisas');
    expect(addMoreThings(old(), 'dormir').hidden).toEqual([]);
  });

  it('cópia de segurança antiga abre igual, e a pasta ainda pode ser adicionada', async () => {
    const lib = old();
    const text = await encodeBackup(lib, DEFAULT_SETTINGS, [], 1, DEFAULT_ROUTINE);
    const back = decodeBackup(text).library;
    expect(back.boards).toEqual(lib.boards);
    expect(canAddMoreThings(back)).toBe(true);
  });

  it('a pasta com "dormir" dentro não sai até esvaziar', () => {
    expect(removeBlocker(library(), 'pasta-mais-coisas')).not.toBeNull();
  });
});

describe('busca "O que a criança quer dizer?"', () => {
  it('ignora acento e maiúscula, em nome e em texto falado', () => {
    expect(normalizeText('  ÁGUA Pão ')).toBe('agua pao');
    const lib = library();
    expect(searchLibrary(lib, 'AGUA').map((h) => h.id)).toContain('agua');
    expect(searchLibrary(lib, 'pao de').map((h) => h.id)).toContain('pao-de-queijo');
    const spoken = saveButton(
      lib,
      { id: 'custom-1', label: 'vovó', speech: 'Vó Maria', symbol: 'curio', wordClass: 'person' },
      'comidas',
      16,
    );
    expect(searchLibrary(spoken, 'vo maria').map((h) => h.id)).toEqual(['custom-1']);
    expect(searchLibrary(lib, '   ')).toEqual([]);
    expect(searchLibrary(lib, 'zzzz')).toEqual([]);
  });

  it('mostra o caminho inteiro até a figura', () => {
    const lib = createFolder(
      library(),
      { boardId: 'comidas', index: 16 },
      {
        id: 'doces',
        label: 'doces',
        symbol: 'comidas',
      },
    );
    const withFigure = saveButton(
      lib,
      { id: 'custom-1', label: 'brigadeiro', symbol: 'curio', wordClass: 'noun' },
      'doces',
      2,
    );
    const [hit] = searchLibrary(withFigure, 'brigadeiro');
    expect([...hit.path, hit.label].join(' › ')).toBe('Início › Comidas › Doces › brigadeiro');
    expect(searchLibrary(library(), 'quero')[0].path).toEqual(['Início']);
  });

  it('figura escondida e pasta escondida do caminho aparecem, e mostrar revela as duas', () => {
    let lib = toggleHidden(library(), 'pasta-comidas');
    lib = toggleHidden(lib, 'banana');
    const [hit] = searchLibrary(lib, 'banana');
    expect(hit.hidden).toBe(true);
    expect(hit.hiddenFolders).toEqual(['pasta-comidas']);
    const shown = revealFigure(lib, 'banana');
    expect(shown.hidden).toEqual([]);
    expect(shown.boards).toEqual(lib.boards);
    // só a pasta escondida: a figura em si continua como estava
    const onlyFolder = revealFigure(toggleHidden(library(), 'pasta-comidas'), 'maca');
    expect(onlyFolder.hidden).toEqual([]);
  });

  it('nunca empurra figuras: só oferece pastas com espaço vazio', () => {
    const lib = library();
    expect(firstFree(lib, 'inicio')).toBe(-1);
    expect(boardsWithRoom(lib).map((b) => b.id)).not.toContain('inicio');
    expect(boardsWithRoom(lib).map((b) => b.id)).toContain('comidas');
    expect(firstFree(lib, 'comidas')).toBe(position(lib, 'comidas', 'iogurte') + 1);
    const flat = lib.boards.comidas.cells.flat();
    expect(flat.filter((id) => id === null)).toHaveLength(2);
  });

  it('sugere a pasta do desenho, ou Mais coisas quando não há', () => {
    const lib = library();
    expect(suggestFolder(lib, 'banana')).toBe('comidas');
    expect(suggestFolder(lib, 'bola')).toBe('brinquedos');
    expect(suggestFolder(lib, 'escola')).toBe('mais-coisas');
    expect(suggestFolder(lib, 'eu')).toBe('mais-coisas');
    const without = { ...lib, boards: { ...lib.boards } };
    delete without.boards['mais-coisas'];
    expect(suggestFolder(without, 'escola')).toBe('inicio');
  });
});
