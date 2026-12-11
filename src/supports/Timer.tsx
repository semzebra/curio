import { useEffect, useState } from 'react';
import { symbolUrl } from '../app/symbols';
import { findPicture } from '../data/pictures';
import type { Routine } from '../data/routine';
import { AdultButton } from '../ui/AdultButton';
import { BackButton } from '../ui/BackButton';
import { useChild } from '../ui/context';

type Props = { routine: Routine; onBack: () => void; onEdit: () => void };

/** Mockup 9: o disco esvazia; ao final, uma voz calma, sem alarme. */
export function Timer({ routine, onBack, onEdit }: Props) {
  const { library, src, text, speak, speakPictures } = useChild();
  const total = routine.timerMinutes * 60_000;
  const then = findPicture(library, routine.timerThen);
  const [endsAt, setEndsAt] = useState<number>();
  const [left, setLeft] = useState(1);

  useEffect(() => {
    if (!endsAt) return;
    const tick = window.setInterval(() => {
      const rest = Math.max(0, (endsAt - Date.now()) / total);
      setLeft(rest);
      if (rest > 0) return;
      setEndsAt(undefined);
      speak(then ? `acabou. agora ${then.speech || then.label}` : 'acabou');
    }, 250);
    return () => window.clearInterval(tick);
  });

  function toggle() {
    if (endsAt) return setEndsAt(undefined);
    setLeft(1);
    setEndsAt(Date.now() + total);
  }

  const degrees = Math.round(left * 360);
  return (
    <main className="child timer">
      <div className="child-head floating">
        <BackButton onBack={onBack} />
      </div>
      <div className="corner">
        <AdultButton label="Mudar" onClick={onEdit} />
      </div>
      <div className="child-body">
        <div className="line wide-gap">
          <div className="column">
            <div
              className="disc"
              role="img"
              aria-label={`Tempo que falta: ${Math.round(left * 100)}%`}
              style={{
                background: `conic-gradient(#2ba7a0 0deg ${degrees}deg, #dde2e8 ${degrees}deg 360deg)`,
              }}
            >
              <div>
                <img src={symbolUrl('curio-calmo')} alt="" />
              </div>
            </div>
            <button type="button" className="big" onClick={toggle}>
              {text(endsAt ? 'parar' : 'começar')}
            </button>
          </div>
          {then && (
            <button type="button" className="card after" onClick={() => speakPictures([then])}>
              <small>{text('depois')}</small>
              <img src={src(then)} alt="" />
              <span>{text(then.label)}</span>
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
