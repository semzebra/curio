import { useState } from 'react';
import { findPicture, type Picture } from '../data/pictures';
import { BackButton } from '../ui/BackButton';
import { useChild } from '../ui/context';

const FEELINGS = [
  { id: 'feliz', label: 'feliz', say: 'estou feliz' },
  { id: 'triste', label: 'triste', say: 'estou triste' },
  { id: 'bravo', label: 'bravo', say: 'estou bravo' },
  { id: 'medo', label: 'com medo', say: 'estou com medo' },
  { id: 'cansado', label: 'cansado', say: 'estou cansado' },
];
const HELPS = [
  { symbol: 'respirar', label: 'respirar', say: 'quero respirar' },
  { symbol: 'abraco', label: 'abraço', say: 'quero um abraço' },
  { symbol: 'fone', label: 'fone', say: 'quero o fone' },
  { symbol: 'cantinho', label: 'cantinho', say: 'quero meu cantinho' },
];

/** Mockup 10: primeiro como está, depois o que ajuda. */
export function Calm({ onBack }: { onBack: () => void }) {
  const { library, src, text, speak } = useChild();
  const [chosen, setChosen] = useState(false);
  const feelingPicture = (id: string): Picture =>
    findPicture(library, id) ?? { id, label: id, symbol: id };

  return (
    <main className="child calm">
      <div className="child-head">
        <BackButton onBack={onBack} />
        <h1>{text(chosen ? 'o que ajuda?' : 'como você está?')}</h1>
      </div>
      <div className="child-body">
        <div className="line choices">
          {!chosen &&
            FEELINGS.map((feeling) => (
              <button
                key={feeling.id}
                type="button"
                className="card choice"
                onClick={() => {
                  speak(feeling.say);
                  setChosen(true);
                }}
              >
                <img src={src(feelingPicture(feeling.id))} alt="" />
                <span>{text(feeling.label)}</span>
              </button>
            ))}
          {chosen &&
            HELPS.map((help) => (
              <button
                key={help.symbol}
                type="button"
                className="card choice wide"
                onClick={() => speak(help.say)}
              >
                <img src={src(help)} alt="" />
                <span>{text(help.label)}</span>
              </button>
            ))}
        </div>
        {chosen && (
          <button type="button" className="big" onClick={() => setChosen(false)}>
            {text('escolher outro sentimento')}
          </button>
        )}
      </div>
    </main>
  );
}
