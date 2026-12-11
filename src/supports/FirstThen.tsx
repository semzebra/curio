import { useState } from 'react';
import { symbolUrl } from '../app/symbols';
import { findPicture } from '../data/pictures';
import type { Routine } from '../data/routine';
import { AdultButton } from '../ui/AdultButton';
import { BackButton } from '../ui/BackButton';
import { useChild } from '../ui/context';

type Props = { routine: Routine; onBack: () => void; onEdit: () => void };

/** Mockup 7. */
export function FirstThen({ routine, onBack, onEdit }: Props) {
  const { library, src, text, speak, speakPictures } = useChild();
  const [done, setDone] = useState(false);
  const items = [
    { title: 'primeiro', picture: findPicture(library, routine.first), focus: !done },
    { title: 'depois', picture: findPicture(library, routine.then), focus: done },
  ];

  function toggle() {
    const next = items[1].picture;
    if (!done && next) speakPictures([{ id: 'agora', label: `agora ${next.label}`, symbol: '' }]);
    else speak('de novo');
    setDone(!done);
  }

  return (
    <main className="child first-then">
      <div className="child-head floating">
        <BackButton onBack={onBack} />
      </div>
      <div className="corner">
        <AdultButton label="Mudar" onClick={onEdit} />
      </div>
      <div className="child-body">
        <div className="line">
          {items.map(({ title, picture, focus }, index) => (
            <div key={title} className="line">
              {index === 1 && (
                <svg className="arrow" viewBox="0 0 130 100" aria-hidden="true">
                  <path d="M8 34h62V10l52 40-52 40V66H8z" />
                </svg>
              )}
              <button
                type="button"
                className="card step"
                data-focus={focus}
                onClick={() => picture && speakPictures([picture])}
              >
                <small>{text(title)}</small>
                {picture && <img src={src(picture)} alt="" />}
                <span>{picture && text(picture.label)}</span>
                {done && index === 0 && (
                  <img className="badge" src={symbolUrl('sim')} alt="feito" />
                )}
              </button>
            </div>
          ))}
        </div>
        <button type="button" className="big green" onClick={toggle}>
          <img src={symbolUrl('sim')} alt="" />
          {text(done ? 'recomeçar' : 'pronto')}
        </button>
      </div>
    </main>
  );
}
