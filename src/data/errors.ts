/**
 * Registro dos últimos erros, só neste aparelho. Nada é enviado: o adulto pode
 * copiar o texto em Ajustes e mandar a quem ajuda. Não guarda nomes nem figuras.
 */
export type LoggedError = { at: number; where: string; message: string };

const KEY = 'curio:errors';
const MAX = 20;

export function loadErrors(): LoggedError[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(saved) ? saved.slice(-MAX) : [];
  } catch {
    return [];
  }
}

export function logError(where: string, error: unknown, now = Date.now()) {
  const message = (error instanceof Error ? `${error.name}: ${error.message}` : String(error))
    .replace(/\s+/g, ' ')
    .slice(0, 200);
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify([...loadErrors(), { at: now, where, message }].slice(-MAX)),
    );
  } catch {
    // o registro é opcional
  }
}

export function clearErrors() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // o registro é opcional
  }
}

export function errorsAsText(errors: LoggedError[], version: string, agent: string): string {
  const lines = errors.map((e) => `${new Date(e.at).toISOString()} [${e.where}] ${e.message}`);
  return [`Curió ${version}`, agent, '', ...lines].join('\n');
}

/** Pega o que escapa de qualquer tela. */
export function watchErrors() {
  window.addEventListener('error', (e) => logError('janela', e.error ?? e.message));
  window.addEventListener('unhandledrejection', (e) => logError('promessa', e.reason));
}
