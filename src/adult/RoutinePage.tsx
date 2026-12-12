import { useState } from 'react';
import {
  calmFeelings,
  CALM_FEELINGS,
  DEFAULT_CALM,
  HELPS_MAX,
  commonRequests,
  helpsFor,
  type Calm,
} from '../data/calm';
import { allPictures, findPicture, type Picture } from '../data/pictures';
import { AGENDA_MAX, TIMER_OPTIONS, type Routine } from '../data/routine';
import { useChild } from '../ui/context';
import { PicturePicker } from './PicturePicker';

type Props = {
  routine: Routine;
  onChange: (changes: Partial<Routine>) => void;
  calm: Calm;
  onCalm: (calm: Calm) => void;
  onOpen: (screen: 'firstThen' | 'agenda' | 'timer' | 'calm') => void;
};

export function RoutinePage({ routine, onChange, calm, onCalm, onOpen }: Props) {
  const { library, src } = useChild();
  const [picking, setPicking] = useState<(id: string) => void>();
  const [feeling, setFeeling] = useState(CALM_FEELINGS[0]);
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

  const feelings = calmFeelings(library);
  const chosen = feelings.find((f) => f.id === feeling) ?? feelings[0];
  const listed = (ids: string[], pictures: Picture[], change: (ids: string[]) => void) => (
    <div className="row">
      {pictures.map((picture) => (
        <div key={picture.id} className="agenda-slot">
          <div className="slot" aria-label={picture.label}>
            <img src={src(picture)} alt="" />
            <span>{picture.label}</span>
          </div>
          <button
            type="button"
            className="link"
            aria-label={`Tirar ${picture.label}`}
            onClick={() => change(ids.filter((id) => id !== picture.id))}
          >
            tirar
          </button>
        </div>
      ))}
      {ids.length < HELPS_MAX && (
        <button
          type="button"
          className="slot"
          onClick={() => pick((id) => change([...new Set([...ids, id])]))}
        >
          + figura
        </button>
      )}
    </div>
  );

  const open = (screen: 'firstThen' | 'agenda' | 'timer' | 'calm', name: string) => (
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
      <section className="panel">
        <h2>Como estou</h2>
        <p className="muted">
          Os sentimentos vêm da pasta Sentir da prancha. Aqui você escolhe o que a criança pode
          pedir em cada um, e o que vale para qualquer sentimento.
        </p>
        <div className="tabs" role="group" aria-label="Sentimento">
          {feelings.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={f.id === chosen?.id}
              onClick={() => setFeeling(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
        {chosen && (
          <>
            <h3>Quando está {chosen.label}</h3>
            {listed(calm.helps[chosen.id] ?? [], helpsFor(library, calm, chosen.id), (ids) =>
              onCalm({ ...calm, helps: { ...calm.helps, [chosen.id]: ids } }),
            )}
          </>
        )}
        <h3>Para qualquer sentimento (“quero outra coisa”)</h3>
        {listed(calm.common, commonRequests(library, calm), (common) =>
          onCalm({ ...calm, common }),
        )}
        <div className="row">
          <button type="button" className="primary" onClick={() => onOpen('calm')}>
            Mostrar como estou
          </button>
          <button type="button" className="outline" onClick={() => onCalm(DEFAULT_CALM)}>
            Voltar ao padrão
          </button>
        </div>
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
