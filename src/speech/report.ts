import type { VoiceInfo } from './speech';

export type Attempt = {
  word: string;
  voice: string;
  online: boolean;
  outcome: string;
  delayMs?: number;
};

/** Mediana do tempo até o som começar, só das tentativas que falaram. */
export function medianDelay(attempts: readonly Attempt[]): number | undefined {
  const times = attempts.flatMap((a) => (a.delayMs === undefined ? [] : [a.delayMs]));
  if (times.length === 0) return undefined;
  times.sort((a, b) => a - b);
  const mid = Math.floor(times.length / 2);
  return times.length % 2 ? times[mid] : Math.round((times[mid - 1] + times[mid]) / 2);
}

export function buildReport(input: {
  version: string;
  device: string;
  screen: string;
  voices: readonly VoiceInfo[];
  attempts: readonly Attempt[];
}): string {
  const median = medianDelay(input.attempts);
  return [
    `Curió ${input.version} · teste de voz`,
    `Aparelho: ${input.device}`,
    `Tela: ${input.screen}`,
    `Vozes em português: ${input.voices.length}`,
    ...input.voices.map(
      (v) => `  - ${v.name} (${v.lang}, ${v.localService ? 'no aparelho' : 'pela internet'})`,
    ),
    `Tentativas: ${input.attempts.length}`,
    ...input.attempts.map(
      (a) =>
        `  - "${a.word}" · ${a.voice} · ${a.online ? 'com internet' : 'sem internet'} · ${a.outcome}` +
        (a.delayMs === undefined ? '' : ` em ${a.delayMs} ms`),
    ),
    `Mediana até o som: ${median === undefined ? 'sem medida' : `${median} ms`}`,
  ].join('\n');
}
