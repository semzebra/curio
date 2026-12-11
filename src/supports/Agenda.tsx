import { symbolUrl } from '../app/symbols';
import { findPicture } from '../data/pictures';
import type { Routine } from '../data/routine';
import { AdultButton } from '../ui/AdultButton';
import { BackButton } from '../ui/BackButton';
import { useChild } from '../ui/context';

type Props = {
  routine: Routine;
  onChange: (changes: Partial<Routine>) => void;
  onBack: () => void;
  onEdit: () => void;
};

/** Mockup 8. */
export function Agenda({ routine, onChange, onBack, onEdit }: Props) {
  const { library, src, text, speak, speakPictures } = useChild();
  const items = routine.agenda.flatMap((id) => findPicture(library, id) ?? []);
  const done = Math.min(routine.done, items.length);
  const finished = done >= items.length;

  function advance() {
    const next = finished ? 0 : done + 1;
    onChange({ done: next });
    if (items[next]) speak(`agora ${items[next].speech || items[next].label}`);
    else speak('acabou');
  }

  return (
    <main className="child agenda">
      <div className="child-head">
        <BackButton onBack={onBack} />
        <h1>{text('meu dia')}</h1>
        <AdultButton label="Mudar" onClick={onEdit} />
      </div>
      <div className="child-body">
        <ol className="day">
          {items.map((picture, index) => (
            <li key={index}>
              <button
                type="button"
                className="card"
                data-state={index < done ? 'done' : index === done ? 'now' : 'next'}
                aria-current={index === done ? 'step' : undefined}
                onClick={() => speakPictures([picture])}
              >
                <img src={src(picture)} alt="" />
                <span>{text(picture.label)}</span>
                {index < done && <img className="check" src={symbolUrl('sim')} alt="feito" />}
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className="big green" onClick={advance}>
          <img src={symbolUrl('sim')} alt="" />
          {text(finished ? 'começar de novo' : 'pronto')}
        </button>
      </div>
    </main>
  );
}
