import { useState } from 'react';
import { showAll, showStarter, swapCells, toggleHidden, type Library } from '../data/library';
import { useChild } from '../ui/context';

type Mode = 'visibility' | 'move' | 'edit';

const MODES: { id: Mode; name: string; help: string }[] = [
  {
    id: 'visibility',
    name: 'Mostrar ou esconder',
    help: 'Toque para mostrar ou esconder. A figura escondida guarda o lugar.',
  },
  {
    id: 'move',
    name: 'Mover',
    help: 'Toque numa figura e depois no destino. Evite mover o que a criança já sabe achar. Palavras que aparecem nas pastas mudam em todas.',
  },
  { id: 'edit', name: 'Editar', help: 'Toque numa figura para editar, ou num espaço vazio.' },
];

type Props = {
  boardId: string;
  onBoard: (id: string) => void;
  onCommit: (library: Library) => void;
  onUndo: () => void;
  canUndo: boolean;
  onFigure: (index: number) => void;
};

/** Mockup 19, com mover e desfazer. */
export function BoardEditor({ boardId, onBoard, onCommit, onUndo, canUndo, onFigure }: Props) {
  const { library, src } = useChild();
  const [mode, setMode] = useState<Mode>('visibility');
  const [moving, setMoving] = useState<number>();
  const [notice, setNotice] = useState('');
  const board = library.boards[boardId];
  const cells = board.cells.flat();
  const hidden = new Set(library.hidden);
  const filled = cells.filter((id) => id !== null);
  const visible = filled.filter((id) => !hidden.has(id)).length;

  function tap(index: number) {
    const id = cells[index];
    setNotice('');
    if (mode === 'visibility') {
      if (id) onCommit(toggleHidden(library, id));
    } else if (mode === 'edit') onFigure(index);
    else if (moving === undefined) {
      if (id) setMoving(index);
    } else {
      if (moving !== index) onCommit(swapCells(library, boardId, moving, index));
      setMoving(undefined);
    }
  }

  function newFigure() {
    const empty = cells.indexOf(null);
    if (empty >= 0) return onFigure(empty);
    setNotice('Esta prancha está cheia. Escolha uma pasta ou tire uma figura em “Editar”.');
  }

  return (
    <>
      <div className="title-row">
        <h1>{boardId === library.home ? 'Prancha inicial' : `Pasta ${board.name}`}</h1>
        <button type="button" className="outline" disabled={!canUndo} onClick={onUndo}>
          Desfazer
        </button>
        <button type="button" className="primary" onClick={newFigure}>
          Nova figura
        </button>
      </div>
      <div className="tabs" role="group" aria-label="Prancha">
        {Object.values(library.boards).map((b) => (
          <button
            key={b.id}
            type="button"
            aria-pressed={b.id === boardId}
            onClick={() => {
              setMoving(undefined);
              onBoard(b.id);
            }}
          >
            {b.name}
          </button>
        ))}
        <span className="gap" />
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={m.id === mode}
            onClick={() => {
              setMoving(undefined);
              setMode(m.id);
            }}
          >
            {m.name}
          </button>
        ))}
      </div>
      <div className="editor-bar">
        <p className="muted">
          {MODES.find((m) => m.id === mode)!.help}{' '}
          <b>
            {visible} de {filled.length} visíveis
          </b>
        </p>
        {boardId === library.home && (
          <button type="button" className="outline" onClick={() => onCommit(showStarter(library))}>
            Só as 9 do começo
          </button>
        )}
        <button
          type="button"
          className="outline"
          onClick={() => onCommit(showAll(library, boardId))}
        >
          Mostrar todas
        </button>
      </div>
      <p role="alert" className="notice">
        {notice}
      </p>
      <div className="editor-grid">
        {cells.map((id, index) => {
          const button = id ? library.buttons[id] : undefined;
          const off = id !== null && hidden.has(id);
          const verb =
            mode === 'visibility'
              ? off
                ? 'Mostrar'
                : 'Esconder'
              : mode === 'move'
                ? 'Mover'
                : 'Editar';
          return (
            <button
              key={index}
              type="button"
              data-hidden={off}
              data-empty={!button}
              data-moving={moving === index}
              aria-label={button ? `${verb} ${button.label}` : `Espaço vazio ${index + 1}`}
              onClick={() => tap(index)}
            >
              {button && (
                <>
                  <img src={src(button)} alt="" />
                  <strong>{button.label}</strong>
                  <small>{off ? 'escondida' : 'visível'}</small>
                </>
              )}
              {!button && <small>{mode === 'edit' ? '+ nova figura' : 'vazio'}</small>}
            </button>
          );
        })}
      </div>
    </>
  );
}
