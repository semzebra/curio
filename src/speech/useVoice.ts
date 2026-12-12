import { useEffect, useMemo, useState } from 'react';
import { portugueseVoices, voiceStatus, watchVoices } from './speech';

export function useVoice(voiceURI: string) {
  const [all, setAll] = useState<SpeechSynthesisVoice[]>([]);
  useEffect(() => watchVoices(setAll), []);
  const voices = useMemo(() => portugueseVoices(all), [all]);
  return {
    voices,
    voice: voices.find((v) => v.voiceURI === voiceURI) ?? voices[0],
    status: voiceStatus(voices),
  };
}
