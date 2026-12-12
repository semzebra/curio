/**
 * "Como estou": primeiro o sentimento, depois o que ajuda. Os sentimentos são
 * figuras da prancha (pasta Sentir), então a família edita num lugar só; aqui
 * ficam as ajudas de cada um e os pedidos que valem para qualquer sentimento.
 */
import { findPicture, type Picture } from './pictures';
import type { Library } from './library';

export type Calm = {
  /** por sentimento, as figuras que a criança pode pedir */
  helps: Record<string, string[]>;
  /** pedidos para qualquer sentimento (água, banheiro...) */
  common: string[];
};

/** Sentimentos da pasta Sentir que entram nesta tela; dor tem tela própria. */
export const CALM_FEELINGS = ['feliz', 'triste', 'bravo', 'medo', 'cansado', 'barulho'];
export const HELPS_MAX = 6;

export const DEFAULT_CALM: Calm = {
  helps: {
    feliz: ['brincar', 'abraco', 'mamae', 'papai'],
    triste: ['abraco', 'mamae', 'papai', 'rotina:cantinho', 'rotina:respirar'],
    bravo: ['rotina:respirar', 'rotina:cantinho', 'parar', 'rotina:fone'],
    medo: ['abraco', 'mamae', 'papai', 'rotina:cantinho'],
    cansado: ['dormir', 'rotina:cantinho', 'abraco', 'agua'],
    barulho: ['rotina:fone', 'rotina:cantinho', 'parar', 'abraco'],
  },
  common: ['agua', 'banheiro', 'comer', 'ajuda', 'mamae', 'papai'],
};

const FEELING_PHRASES: Record<string, string> = {
  feliz: 'estou feliz',
  triste: 'estou triste',
  bravo: 'estou bravo',
  medo: 'estou com medo',
  cansado: 'estou cansado',
  barulho: 'está muito barulho',
};

const HELP_PHRASES: Record<string, string> = {
  'rotina:respirar': 'quero respirar',
  'rotina:cantinho': 'quero meu cantinho',
  'rotina:fone': 'quero o fone',
  abraco: 'quero um abraço',
  agua: 'quero água',
  banheiro: 'quero ir ao banheiro',
  mamae: 'quero a mamãe',
  papai: 'quero o papai',
  parar: 'quero parar',
  dormir: 'quero dormir',
  brincar: 'quero brincar',
  comer: 'quero comer',
  ajuda: 'quero ajuda',
};

export const feelingPhrase = (picture: Picture) =>
  FEELING_PHRASES[picture.id] ?? `estou ${picture.label}`;
export const helpPhrase = (picture: Picture) =>
  HELP_PHRASES[picture.id] ?? `quero ${picture.label}`;

/** Sentimentos que a criança vê: os da pasta Sentir, menos os escondidos ou tirados. */
export function calmFeelings(library: Library): Picture[] {
  const exist = CALM_FEELINGS.flatMap((id) => library.buttons[id] ?? []);
  const hidden = new Set(library.hidden);
  const shown = exist.filter((b) => !hidden.has(b.id));
  // nunca uma tela vazia
  return shown.length > 0 ? shown : exist;
}

const pictures = (library: Library, ids: string[] | undefined): Picture[] => {
  const seen = new Set<string>();
  return (ids ?? []).flatMap((id) => {
    const picture = seen.has(id) ? undefined : findPicture(library, id);
    seen.add(id);
    return picture ? [picture] : [];
  });
};

export const helpsFor = (library: Library, calm: Calm, feeling: string) =>
  pictures(library, calm.helps[feeling]);

export const commonRequests = (library: Library, calm: Calm) => pictures(library, calm.common);

const strings = (value: unknown, fallback: string[]) =>
  Array.isArray(value) && value.every((x) => typeof x === 'string')
    ? (value as string[]).slice(0, HELPS_MAX)
    : fallback;

/** Lê o que estiver salvo; o que faltar ou vier estranho volta ao padrão. */
export function parseCalm(value: unknown): Calm {
  const v = (typeof value === 'object' && value !== null ? value : {}) as Record<string, unknown>;
  const saved = (typeof v.helps === 'object' && v.helps !== null ? v.helps : {}) as Record<
    string,
    unknown
  >;
  const helps = Object.fromEntries(
    CALM_FEELINGS.map((id) => [id, strings(saved[id], DEFAULT_CALM.helps[id])]),
  );
  return { helps, common: strings(v.common, DEFAULT_CALM.common) };
}

const KEY = 'curio:calm';

export function loadCalm(): Calm {
  try {
    return parseCalm(JSON.parse(localStorage.getItem(KEY) ?? '{}'));
  } catch {
    return DEFAULT_CALM;
  }
}

export function saveCalm(calm: Calm) {
  try {
    localStorage.setItem(KEY, JSON.stringify(calm));
  } catch {
    // sem armazenamento, vale até fechar o app
  }
}
