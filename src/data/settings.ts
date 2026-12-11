export type Settings = {
  voiceURI: string;
  rate: number;
  uppercase: boolean;
  /** quanto tempo o dedo precisa ficar para a figura responder */
  holdMs: number;
  /** por quanto tempo um toque repetido é ignorado */
  repeatMs: number;
  /** código da área do adulto; vazio até ser criado */
  pin: string;
  /** como o botão "Atividades" da prancha responde */
  menuButton: MenuButton;
};

export type MenuButton = 'tap' | 'hold' | 'hidden';
const MENU_BUTTONS: MenuButton[] = ['tap', 'hold', 'hidden'];

export const DEFAULT_SETTINGS: Settings = {
  voiceURI: '',
  rate: 0.9,
  uppercase: true,
  holdMs: 0,
  repeatMs: 500,
  pin: '',
  menuButton: 'tap',
};

export const HOLD_OPTIONS = [0, 200, 400, 700, 1000];
export const REPEAT_OPTIONS = [0, 500, 1000, 2000];

const KEY = 'curio:settings';

/** Lê o que estiver salvo, ignorando qualquer valor estranho. */
export function parseSettings(raw: string | null): Settings {
  let saved: Partial<Record<keyof Settings, unknown>> = {};
  try {
    saved = JSON.parse(raw ?? '{}') ?? {};
  } catch {
    // dado corrompido: usa o padrão
  }
  const d = DEFAULT_SETTINGS;
  const oneOf = <T>(value: unknown, options: readonly T[], fallback: T) =>
    options.includes(value as T) ? (value as T) : fallback;
  return {
    voiceURI: typeof saved.voiceURI === 'string' ? saved.voiceURI : d.voiceURI,
    rate:
      typeof saved.rate === 'number' && saved.rate >= 0.5 && saved.rate <= 1.2
        ? saved.rate
        : d.rate,
    uppercase: typeof saved.uppercase === 'boolean' ? saved.uppercase : d.uppercase,
    holdMs: oneOf(saved.holdMs, HOLD_OPTIONS, d.holdMs),
    repeatMs: oneOf(saved.repeatMs, REPEAT_OPTIONS, d.repeatMs),
    menuButton: oneOf<MenuButton>(saved.menuButton, MENU_BUTTONS, d.menuButton),
    pin: typeof saved.pin === 'string' && /^\d{4}$/.test(saved.pin) ? saved.pin : d.pin,
  };
}

/** A v0.1 guardava aqui quantas figuras mostrar; serve para criar a primeira prancha. */
export function legacyMode(): 'start' | 'all' {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}')?.mode === 'all' ? 'all' : 'start';
  } catch {
    return 'start';
  }
}

export function loadSettings(): Settings {
  try {
    return parseSettings(localStorage.getItem(KEY));
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: Settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // sem armazenamento, os ajustes valem até fechar o app
  }
}
