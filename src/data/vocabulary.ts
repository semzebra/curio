import data from './vocabulary.json';

export type WordClass =
  'person' | 'verb' | 'descriptive' | 'noun' | 'social' | 'question' | 'negation' | 'folder';

export type BoardButton = {
  id: string;
  label: string;
  symbol: string;
  wordClass: WordClass;
  /** texto falado, quando for diferente do rótulo */
  speech?: string;
  /** id da prancha que este botão abre */
  opens?: string;
  /** foto da família; substitui o desenho */
  image?: string;
  /** gravação da família; substitui a voz do aparelho */
  audio?: string;
};

/** A posição pertence à prancha, não ao botão. */
export type Board = { id: string; name: string; cells: (string | null)[][] };

export type Vocabulary = {
  home: string;
  /** botões visíveis no modo "começo" */
  starter: string[];
  buttons: Record<string, BoardButton>;
  boards: Record<string, Board>;
};

export const vocabulary = data as unknown as Vocabulary;
