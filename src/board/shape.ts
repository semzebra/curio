/**
 * O formato da prancha sai da medida da janela, não do tipo de aparelho: entre os
 * formatos possíveis, vale o que dá as maiores figuras. Assim ela se adapta a
 * qualquer tela, inclusive janela dividida, dobrável e navegador no computador.
 */

/** Ordem das 18 posições (leitura da tela larga, 6×3) em cada número de colunas. */
const ORDERS: Record<number, (number | null)[]> = {
  6: Array.from({ length: 18 }, (_, i) => i),
  // 4 colunas, núcleo no alto (mockup 6)
  4: [0, 1, 2, 3, 6, 7, 8, 9, 12, 13, 14, 15, 4, 10, 16, null, 5, 11, 17],
  // 3 colunas: cada coluna da tela larga vira uma faixa de 3 figuras
  3: [0, 1, 2, 6, 7, 8, 12, 13, 14, 3, 9, 15, 4, 10, 16, 5, 11, 17],
};

/**
 * Abaixo desta largura, rótulos como “brinquedos” não cabem inteiros e a prancha
 * parece espremida. Com 90, um celular grande (412×780, como o Galaxy S24 FE no
 * Chrome) ficava com 4 colunas de 91 px; com 110 ele prefere 3, mais largas.
 */
const COMFORT_WIDTH = 110;

export type Shape = {
  columns: number;
  rows: number;
  order: (number | null)[];
  /** frase no alto e controles embaixo, quando a largura não comporta tudo numa barra só */
  stacked: boolean;
  /** menor lado estimado de uma figura, em px; serve para dimensionar o texto */
  cell: number;
  /** largura estimada de uma figura, em px */
  width: number;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
/** Largura mínima para Início, Atividades, frase, Apagar e Falar caberem numa barra só. */
const INLINE_MIN_WIDTH = 560;

function estimate(width: number, height: number, columns: number): Shape {
  const order = ORDERS[columns];
  const rows = Math.ceil(order.length / columns);
  const stacked = width < INLINE_MIN_WIDTH;
  const gap = clamp(Math.min(width, height) * 0.014, 8, 14);
  const side = clamp(width * 0.02, 12, 20);
  // as mesmas fórmulas do CSS: altura da barra, ou frase mais controles
  const chrome = stacked
    ? clamp(height * 0.1, 64, 96) + clamp(height * 0.085, 56, 76) + 2 * gap
    : clamp(height * 0.17, 64, 150) + gap;
  const edges = 10 + 24;
  const cellW = (width - 2 * side - (columns - 1) * gap) / columns;
  const cellH = (height - chrome - edges - (rows - 1) * gap) / rows;
  return { columns, rows, order, stacked, cell: Math.max(0, Math.min(cellW, cellH)), width: cellW };
}

/** Figura maior é melhor, mas figura estreita demais perde pontos. */
const score = (shape: Shape) => shape.cell * Math.min(1, shape.width / COMFORT_WIDTH);

export function chooseShape(width: number, height: number): Shape {
  return [6, 4, 3]
    .map((columns) => estimate(width, height, columns))
    .reduce((best, shape) => (score(shape) > score(best) ? shape : best));
}
