import { useState } from 'react';
import {
  calmFeelings,
  commonRequests,
  feelingPhrase,
  helpPhrase,
  helpsFor,
  type Calm as CalmConfig,
} from '../data/calm';
import type { Picture } from '../data/pictures';
import { BackButton } from '../ui/BackButton';
import { useChild } from '../ui/context';

type Step =
  { name: 'feeling' } | { name: 'help'; feeling: string } | { name: 'common'; feeling?: string };

/** Mockup 10: primeiro como está, depois o que ajuda, ou outra coisa que a criança queira. */
export function Calm({ calm, onBack }: { calm: CalmConfig; onBack: () => void }) {
  const { library, src, text, speak } = useChild();
  const [step, setStep] = useState<Step>({ name: 'feeling' });

  const title =
    step.name === 'feeling'
      ? 'como você está?'
      : step.name === 'help'
        ? 'o que ajuda?'
        : 'o que você quer?';
  const cards: { picture: Picture; say: string; onPick?: () => void }[] =
    step.name === 'feeling'
      ? calmFeelings(library).map((picture) => ({
          picture,
          say: feelingPhrase(picture),
          onPick: () => setStep({ name: 'help', feeling: picture.id }),
        }))
      : (step.name === 'help'
          ? helpsFor(library, calm, step.feeling)
          : commonRequests(library, calm)
        ).map((picture) => ({ picture, say: helpPhrase(picture) }));

  return (
    <main className="child calm">
      <div className="child-head">
        <BackButton onBack={onBack} />
        <h1>{text(title)}</h1>
      </div>
      <div className="child-body">
        <div className="line choices">
          {cards.map(({ picture, say, onPick }) => (
            <button
              key={picture.id}
              type="button"
              className={`card choice${step.name === 'feeling' ? '' : ' wide'}`}
              onClick={() => {
                speak(say);
                onPick?.();
              }}
            >
              <img src={src(picture)} alt="" />
              <span>{text(picture.label)}</span>
            </button>
          ))}
        </div>
        {step.name === 'help' && (
          <button
            type="button"
            className="big"
            onClick={() => setStep({ name: 'common', feeling: step.feeling })}
          >
            {text('quero outra coisa')}
          </button>
        )}
        {step.name === 'common' && step.feeling && (
          <button
            type="button"
            className="big"
            onClick={() => setStep({ name: 'help', feeling: step.feeling! })}
          >
            {text('voltar')}
          </button>
        )}
        {step.name !== 'feeling' && (
          <button type="button" className="big" onClick={() => setStep({ name: 'feeling' })}>
            {text('escolher outro sentimento')}
          </button>
        )}
      </div>
    </main>
  );
}
