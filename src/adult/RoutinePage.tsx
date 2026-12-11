import { useState } from 'react';
import { allPictures, findPicture } from '../data/pictures';
import { AGENDA_MAX, TIMER_OPTIONS, type Routine } from '../data/routine';
import { useChild } from '../ui/context';
import { PicturePicker } from './PicturePicker';

type Props = {
  routine: Routine;
  onChange: (changes: Partial<Routine>) => void;
  onOpen: (screen: 'firstThen' | 'agenda' | 'timer') => void;
};

export function RoutinePage({ routine, onChange, onOpen }: Props) {
  const { library, src } = useChild();
  const [picking, setPicking] = useState<(id: string) => void>();
  const pick = (apply: (id: string) => void) => setPicking(() => apply);

  function slot(label: string, id: string, apply: (id: string) => void) {
    const picture = findPicture(library, id);
    return (
      <button
        type="button"
        className="slot"
        aria-label={`${label}: ${picture?.label ?? 'escolher'}`}
        onClick={() => pick(apply)}
      >
        <small>{label}</small>
        {picture && <img src={src(picture)} alt="" />}
        <span>{picture?.label ?? 'escolher'}</span>
      </button>
    );
  }

  const open = (screen: 'firstThen' | 'agenda' | 'timer', name: string) => (
    <button type="button" className="primary" onClick={() => onOpen(screen)}>
      Mostrar {name}
    </button>
  );

  return (
    <>
      <h1>Rotina</h1>
      <section className="panel">
        <h2>Primeiro e depois</h2>
        <div className="row">
          {slot('Primeiro', routine.first, (first) => onChange({ first }))}
          {slot('Depois', routine.then, (then) => onChange({ then }))}
        </div>
        <div className="row">{open('firstThen', 'primeiro e depois')}</div>
      </section>
      <section className="panel">
        <h2>Meu dia</h2>
        <div className="row">
          {routine.agenda.map((id, index) => (
            <div key={index} className="agenda-slot">
              {slot(`Passo ${index + 1}`, id, (next) =>
                onChange({
                  agenda: routine.agenda.map((a, i) => (i === index ? next : a)),
                  done: 0,
                }),
              )}
              <button
                type="button"
                className="link"
                aria-label={`Tirar passo ${index + 1}`}
                onClick={() =>
                  onChange({ agenda: routine.agenda.filter((_, i) => i !== index), done: 0 })
                }
              >
                tirar
              </button>
            </div>
          ))}
          {routine.agenda.length < AGENDA_MAX && (
            <button
              type="button"
              className="slot"
              onClick={() => pick((id) => onChange({ agenda: [...routine.agenda, id], done: 0 }))}
            >
              + passo
            </button>
          )}
        </div>
        <div className="row">{open('agenda', 'meu dia')}</div>
      </section>
      <section className="panel">
        <h2>Temporizador</h2>
        <div className="row">
          <label>
            Duração
            <select
              value={routine.timerMinutes}
              onChange={(e) => onChange({ timerMinutes: Number(e.target.value) })}
            >
              {TIMER_OPTIONS.map((m) => (
                <option key={m} value={m}>
                  {m} min
                </option>
              ))}
            </select>
          </label>
          {slot('Quando acabar', routine.timerThen, (timerThen) => onChange({ timerThen }))}
        </div>
        <div className="row">{open('timer', 'temporizador')}</div>
      </section>
      {picking && (
        <PicturePicker
          title="Escolher figura"
          pictures={allPictures(library)}
          onClose={() => setPicking(undefined)}
          onPick={(p) => {
            picking(p.id);
            setPicking(undefined);
          }}
        />
      )}
    </>
  );
}
