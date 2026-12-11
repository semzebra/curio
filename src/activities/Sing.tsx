import { useEffect, useRef, useState } from 'react';
import { symbolUrl } from '../app/symbols';
import { WORDS } from '../data/content';
import { folderPictures } from '../data/pictures';
import { startRecording, type Recording } from '../speech/record';
import { BackButton } from '../ui/BackButton';
import { useChild } from '../ui/context';

const SYLLABLE_MS = 800;

/** Mockup 14. A voz da criança toca uma vez e não é guardada. */
export function Sing({ onBack }: { onBack: () => void }) {
  const { library, src, text, speak, speakPictures } = useChild();
  const words = folderPictures(library, ['comidas', 'brinquedos']);
  const [number, setNumber] = useState(() =>
    Math.max(
      0,
      words.findIndex((w) => w.id === 'banana'),
    ),
  );
  const [syllable, setSyllable] = useState(-1);
  const [listening, setListening] = useState(false);
  const recording = useRef<Recording>(undefined);
  const timers = useRef<number[]>([]);
  const word = words[number % words.length];
  const syllables = (word && WORDS[word.id]?.syllables) || (word ? [word.label] : []);

  const clear = () => timers.current.forEach(window.clearTimeout);
  useEffect(
    () => () => {
      clear();
      recording.current?.cancel();
    },
    [],
  );

  function slow() {
    clear();
    speak(`${syllables.join('. ')}.`, 0.6);
    timers.current = [...syllables.map((_, i) => i), -1].map((value, i) =>
      window.setTimeout(() => setSyllable(value), i * SYLLABLE_MS),
    );
  }

  async function myTurn() {
    if (listening) {
      setListening(false);
      const blob = await recording.current?.stop();
      recording.current = undefined;
      if (blob) void new Audio(URL.createObjectURL(blob)).play().catch(() => {});
      return;
    }
    setListening(true);
    // sem microfone, o botão continua valendo como "agora é a sua vez"
    recording.current = await startRecording().catch(() => undefined);
  }

  return (
    <main className="child sing">
      <div className="child-head floating">
        <BackButton label="Voltar para as atividades" onBack={onBack} />
      </div>
      {word && (
        <div className="child-body">
          <div className="line">
            <div className="card model">
              <img src={src(word)} alt={word.label} />
              <p>
                {syllables.map((part, i) => (
                  <span key={i} data-on={syllable === i}>
                    {text(part)}
                  </span>
                ))}
              </p>
            </div>
            <button
              type="button"
              className="mascot"
              aria-label="Outra palavra"
              onClick={() => {
                clear();
                setSyllable(-1);
                setNumber(number + 1);
              }}
            >
              <img src={symbolUrl('curio-cantando')} alt="" />
              <span>{text('outra')}</span>
            </button>
          </div>
          <div className="line actions-row">
            <button type="button" className="big" onClick={() => speakPictures([word])}>
              <img src={symbolUrl('falar')} alt="" />
              {text('ouvir')}
            </button>
            <button type="button" className="big" onClick={slow}>
              <img src={symbolUrl('curio-calmo')} alt="" />
              {text('devagar')}
            </button>
            <button type="button" className="big solid" onClick={() => void myTurn()}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="9" y="3" width="6" height="12" rx="3" />
                <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
              </svg>
              {text(listening ? 'pronto' : 'minha vez')}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
