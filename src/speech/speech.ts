/**
 * Única porta de entrada para a fala. As telas não conhecem o motor de voz:
 * gravação da família e voz neural entram aqui depois.
 */
export type VoiceInfo = Pick<SpeechSynthesisVoice, 'name' | 'lang' | 'localService' | 'voiceURI'>;

export type SpeakResult =
  | { ok: true; delayMs: number }
  | { ok: false; reason: 'unsupported' | 'timeout' | 'error'; detail?: string };

const normalize = (lang: string) => lang.replace('_', '-').toLowerCase();

/** Vozes em português: pt-BR antes de outras, instaladas antes das que pedem internet. */
export function portugueseVoices<T extends VoiceInfo>(voices: readonly T[]): T[] {
  const score = (v: T) => (normalize(v.lang) === 'pt-br' ? 2 : 0) + (v.localService ? 1 : 0);
  return voices
    .filter((v) => /^pt(-|$)/.test(normalize(v.lang)))
    .sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name));
}

export type VoiceStatus = 'none' | 'online-only' | 'ok';

/** Sem voz, ou só com vozes que pedem internet (e calam no modo avião). */
export function voiceStatus(voices: readonly VoiceInfo[]): VoiceStatus {
  const portuguese = portugueseVoices(voices);
  if (portuguese.length === 0) return 'none';
  return portuguese.some((v) => v.localService) ? 'ok' : 'online-only';
}

export const speechSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

/** As vozes chegam de forma assíncrona em vários navegadores. */
export function watchVoices(onChange: (voices: SpeechSynthesisVoice[]) => void): () => void {
  if (!speechSupported()) return () => {};
  const read = () => onChange(window.speechSynthesis.getVoices());
  read();
  window.speechSynthesis.addEventListener('voiceschanged', read);
  return () => window.speechSynthesis.removeEventListener('voiceschanged', read);
}

/** Fala o texto e devolve quanto tempo o som demorou a começar. Chamar direto de um toque. */
export function speak(
  text: string,
  options: { voice?: SpeechSynthesisVoice; rate?: number; onEnd?: () => void } = {},
): Promise<SpeakResult> {
  if (!speechSupported()) return Promise.resolve({ ok: false, reason: 'unsupported' });
  const synth = window.speechSynthesis;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'pt-BR';
  utterance.rate = options.rate ?? 0.9;
  if (options.voice) utterance.voice = options.voice;
  utterance.onend = () => options.onEnd?.();
  const startedAt = performance.now();
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => resolve({ ok: false, reason: 'timeout' }), 6000);
    const finish = (result: SpeakResult) => {
      window.clearTimeout(timer);
      resolve(result);
    };
    utterance.onstart = () =>
      finish({ ok: true, delayMs: Math.round(performance.now() - startedAt) });
    utterance.onerror = (event) => finish({ ok: false, reason: 'error', detail: event.error });
    synth.speak(utterance);
  });
}
