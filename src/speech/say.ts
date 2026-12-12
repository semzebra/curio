/**
 * Fala uma sequência de palavras usando a gravação da família quando existe e a
 * voz do aparelho no resto. É a única função de fala que as telas usam.
 */
import { speak, speechSupported } from './speech';

export type Utterance = { text: string; audio?: string };
type Options = { voice?: SpeechSynthesisVoice; rate?: number };

let turn = 0;
let playing: HTMLAudioElement | undefined;

export function stopSpeaking() {
  turn += 1;
  playing?.pause();
  playing = undefined;
  if (speechSupported()) window.speechSynthesis.cancel();
}

/** Junta palavras sem gravação para a voz do aparelho dizer de uma vez. */
export function groupUtterances(parts: Utterance[]): Utterance[] {
  return parts.reduce<Utterance[]>((groups, part) => {
    const last = groups.at(-1);
    if (!part.audio && last && !last.audio) {
      groups[groups.length - 1] = { text: `${last.text} ${part.text}` };
    } else groups.push(part);
    return groups;
  }, []);
}

export function say(parts: Utterance[], options: Options = {}) {
  stopSpeaking();
  const mine = turn;
  const groups = groupUtterances(parts);

  function next(index: number) {
    const part = groups[index];
    if (!part || mine !== turn) return;
    const then = () => next(index + 1);
    // a primeira parte começa já, dentro do toque, como o navegador exige
    const synthesize = () => {
      if (mine !== turn) return;
      void speak(part.text, { ...options, onEnd: then });
    };
    if (!part.audio) return synthesize();
    playing = new Audio(part.audio);
    playing.onended = then;
    // gravação que não toca (formato de outro aparelho) vira voz do aparelho
    playing.play().catch(synthesize);
  }
  next(0);
}
