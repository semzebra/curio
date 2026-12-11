/** Textos de apoio, em arquivo próprio para fonoaudiólogos revisarem sem programar. */

/** artigo e sílabas das figuras do vocabulário inicial */
export const WORDS: Record<string, { article: string; syllables: string[] }> = {
  agua: { article: 'a', syllables: ['á', 'gua'] },
  suco: { article: 'o', syllables: ['su', 'co'] },
  leite: { article: 'o', syllables: ['lei', 'te'] },
  banana: { article: 'a', syllables: ['ba', 'na', 'na'] },
  maca: { article: 'a', syllables: ['ma', 'çã'] },
  pao: { article: 'o', syllables: ['pão'] },
  arroz: { article: 'o', syllables: ['ar', 'roz', 'e', 'fei', 'jão'] },
  biscoito: { article: 'o', syllables: ['bis', 'coi', 'to'] },
  'pao-de-queijo': { article: 'o', syllables: ['pão', 'de', 'quei', 'jo'] },
  iogurte: { article: 'o', syllables: ['i', 'o', 'gur', 'te'] },
  bola: { article: 'a', syllables: ['bo', 'la'] },
  carrinho: { article: 'o', syllables: ['car', 'ri', 'nho'] },
  blocos: { article: 'os', syllables: ['blo', 'cos'] },
  dinossauro: { article: 'o', syllables: ['di', 'nos', 'sau', 'ro'] },
  bolhas: { article: 'as', syllables: ['bo', 'lhas'] },
  massinha: { article: 'a', syllables: ['mas', 'si', 'nha'] },
  livro: { article: 'o', syllables: ['li', 'vro'] },
  musica: { article: 'a', syllables: ['mú', 'si', 'ca'] },
  mamae: { article: 'a', syllables: ['ma', 'mãe'] },
  papai: { article: 'o', syllables: ['pa', 'pai'] },
};

export const WEEK_WORDS = [
  { id: 'mais', tip: 'nas bolhas, no lanche, na música' },
  { id: 'quero', tip: 'na hora de escolher o brinquedo, a fruta ou a roupa' },
  { id: 'ajuda', tip: 'ao abrir um pote, calçar o sapato ou montar blocos' },
  { id: 'acabou', tip: 'no fim do banho, do prato ou do desenho' },
  { id: 'nao', tip: 'quando ele recusar algo: mostre que o “não” é respeitado' },
  { id: 'parar', tip: 'nas cócegas, no balanço, na corrida de carrinhos' },
];

/** muda sozinha a cada semana */
export const weekWord = (now = Date.now()) =>
  WEEK_WORDS[Math.floor(now / (7 * 24 * 3600 * 1000)) % WEEK_WORDS.length];
