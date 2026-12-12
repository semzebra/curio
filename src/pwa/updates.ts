/**
 * Atualização do app. O service worker novo espera todas as janelas fecharem, o
 * que num tablet ou celular que fica aberto pode levar semanas. Por isso o app
 * procura versão nova sozinho e avisa o adulto, que decide quando atualizar:
 * recarregar no meio de uma frase da criança seria pior do que esperar.
 */
export type UpdateState = {
  /** há uma versão nova baixada, esperando para entrar */
  ready: boolean;
  /** quando o app procurou versão nova pela última vez */
  checkedAt?: number;
  checking: boolean;
};

type Register = (options: {
  immediate: boolean;
  onNeedRefresh: () => void;
  onRegisteredSW: (url: string | undefined, registration?: ServiceWorkerRegistration) => void;
}) => (reload?: boolean) => Promise<void>;

/** O que o relógio e a tela fazem, separado para poder ser testado sem navegador. */
export type Environment = {
  now: () => number;
  /** chama quando o app volta para a frente */
  onVisible: (callback: () => void) => void;
  /** chama de tempos em tempos enquanto o app está aberto */
  every: (ms: number, callback: () => void) => void;
  /** chama uma vez quando a versão nova passa a controlar a página */
  onTakeover: (callback: () => void) => void;
  reload: () => void;
};

export const CHECK_EVERY_MS = 60 * 60 * 1000;
/** ao voltar para a frente, não procura de novo se foi há pouco */
export const MIN_GAP_MS = 15 * 60 * 1000;

export function createUpdater(register: Register, env: Environment) {
  let state: UpdateState = { ready: false, checking: false };
  let registration: ServiceWorkerRegistration | undefined;
  let applyUpdate: ((reload?: boolean) => Promise<void>) | undefined;
  const listeners = new Set<() => void>();
  const set = (changes: Partial<UpdateState>) => {
    state = { ...state, ...changes };
    listeners.forEach((listener) => listener());
  };

  async function check(): Promise<void> {
    if (!registration || state.checking) return;
    set({ checking: true });
    try {
      await registration.update();
    } catch {
      // sem internet ou servidor fora do ar: tenta de novo mais tarde
    }
    set({ checking: false, checkedAt: env.now() });
  }

  applyUpdate = register({
    immediate: true,
    onNeedRefresh: () => set({ ready: true }),
    onRegisteredSW: (_url, found) => {
      registration = found;
      set({ checkedAt: env.now() });
    },
  });

  const recent = () => state.checkedAt !== undefined && env.now() - state.checkedAt < MIN_GAP_MS;
  env.onVisible(() => {
    if (!recent()) void check();
  });
  env.every(CHECK_EVERY_MS, () => void check());

  return {
    get: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    check,
    /** Põe a versão nova no lugar e recarrega. Chamar só quando o adulto pedir. */
    apply() {
      // a recarga da biblioteca nem sempre acontece; esta é a garantia
      env.onTakeover(env.reload);
      void applyUpdate?.(true);
    },
  };
}

export type Updater = ReturnType<typeof createUpdater>;
