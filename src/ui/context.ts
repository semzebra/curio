/** O que as telas precisam saber para mostrar e falar figuras. */
import { createContext, useContext } from 'react';
import { symbolUrl } from '../app/symbols';
import type { Library } from '../data/library';
import type { Picture } from '../data/pictures';
import type { Settings } from '../data/settings';
import type { MediaFiles } from '../data/store';
import { say } from '../speech/say';
import { useVoice } from '../speech/useVoice';

export type Child = { library: Library; media: MediaFiles; settings: Settings };

export const ChildContext = createContext<Child | null>(null);

export function useChild() {
  const child = useContext(ChildContext)!;
  const { media, settings } = child;
  const { voice } = useVoice(settings.voiceURI);

  const src = (picture: { symbol: string; image?: string }) =>
    (picture.image ? media[picture.image]?.url : undefined) ?? symbolUrl(picture.symbol);

  const utterance = (p: Picture) => ({
    text: p.speech || p.label,
    audio: p.audio ? media[p.audio]?.url : undefined,
  });

  return {
    ...child,
    src,
    text: (s: string) => (settings.uppercase ? s.toLocaleUpperCase('pt-BR') : s),
    /** fala um texto livre com a voz do aparelho */
    speak: (text: string, rate = settings.rate) => say([{ text }], { voice, rate }),
    /** fala figuras, usando a gravação da família quando houver */
    speakPictures: (pictures: Picture[]) =>
      say(pictures.map(utterance), { voice, rate: settings.rate }),
  };
}
