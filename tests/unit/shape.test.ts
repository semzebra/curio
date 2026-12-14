import { describe, expect, it } from 'vitest';
import { chooseShape } from '../../src/board/shape';

describe('chooseShape', () => {
  it.each([
    ['tablet deitado', 1280, 800, 6, false],
    ['tablet menor', 1024, 600, 6, false],
    ['tablet em pé', 800, 1280, 4, false],
    ['celular em pé', 360, 800, 3, true],
    ['celular pequeno em pé', 360, 640, 3, true],
    ['celular grande em pé', 412, 915, 3, true],
    ['celular grande no navegador (S24 FE)', 412, 780, 3, true],
    ['celular grande, janela mais alta', 390, 844, 3, true],
    ['celular grande com barra', 480, 900, 3, true],
    ['celular deitado', 800, 360, 6, false],
    ['celular curto deitado', 640, 360, 6, false],
  ])('%s (%i×%i)', (_name, width, height, columns, stacked) => {
    const shape = chooseShape(width, height);
    expect(shape.columns).toBe(columns);
    expect(shape.stacked).toBe(stacked);
  });

  it('mantém todas as 18 figuras, uma vez cada, em qualquer formato', () => {
    for (const [w, h] of [
      [360, 800],
      [700, 700],
      [1280, 800],
      [800, 1280],
    ]) {
      const ids = chooseShape(w, h)
        .order.filter((i): i is number => i !== null)
        .sort((a, b) => a - b);
      expect(ids).toEqual(Array.from({ length: 18 }, (_, i) => i));
    }
  });

  it('muda aos poucos: figuras nunca ficam menores ao ganhar tela', () => {
    let last = 0;
    for (let width = 320; width <= 1400; width += 20) {
      const { cell } = chooseShape(width, 800);
      expect(cell).toBeGreaterThanOrEqual(last - 1);
      last = cell;
    }
  });
});
