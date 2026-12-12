import { useState } from 'react';
import {
  missingOriginals,
  moveBlocker,
  moveButton,
  removeBlocker,
  removeButton,
  restoreOriginals,
  sharedIds,
  showAll,
  showStarter,
  toggleHidden,
  type Library,
} from '../data/library';
import { useChild } from '../ui/context';

type Mode = 'visibility' | 'move' | 'remove' | 'edit';

const MODES: { id: Mode; name: string; help: string }[] = [
  {
    id: 'visibility',
    name: 'Esconder',
    help: 'Toque numa figura para mostrá-la ou escondê-la. A figura escondida guarda o lugar.',
  },
  {
    id: 'move',
    name: 'Mover',
    help: 'Toque numa figura e depois no destino. Para levar a figura a outra prancha, troque de prancha nas abas antes de escolher o destino. Evite mover o que a criança já sabe achar.',
  },
  {
    id: 'remove',
    name: 'Tirar',
    help: 'Toque numa figura para tirá-la da prancha. O botão Desfazer traz de volta.',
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
  const [moving, setMoving] = useState<{ boardId: string; index: number }>();
  const [confirming, setConfirming] = useState<string>();
  const [notice, setNotice] = useState('');
  const board = library.boards[boardId];
  const cells = board.cells.flat();
  const hidden = new Set(library.hidden);
  const filled = cells.filter((id) => id !== null);
  const visible = filled.filter((id) => !hidden.has(id)).length;

  const core = sharedIds(library);
  const movingId = moving ? library.boards[moving.boardId]?.cells.flat()[moving.index] : null;
  const movingLabel = movingId ? library.buttons[movingId]?.label : '';

  function tap(index: number) {
    const id = cells[index];
    setNotice('');
    if (mode !== 'remove') setConfirming(undefined);
    if (mode === 'visibility') {
      if (id) onCommit(toggleHidden(library, id));
    } else if (mode === 'edit') onFigure(index);
    else if (mode === 'remove') {
      if (id) remove(id);
    } else if (moving === undefined) {
      if (id) setMoving({ boardId, index });
    } else {
      const to = { boardId, index };
      const blocker = moveBlocker(library, moving, to);
      if (blocker) return setNotice(blocker);
      const same = moving.boardId === boardId && moving.index === index;
      if (!same) onCommit(moveButton(library, moving, to));
      setMoving(undefined);
    }
  }

  function remove(id: string) {
    const blocker = removeBlocker(library, id);
    if (blocker) return setNotice(blocker);
    const label = library.buttons[id].label;
    // núcleo e pastas pedem um segundo toque: some de todas as pranchas
    if ((core.has(id) || library.buttons[id].opens) && confirming !== id) {
      setConfirming(id);
      return setNotice(
        core.has(id)
          ? `“${label}” sai de todas as pranchas. Toque de novo para tirar.`
          : `A pasta “${label}” vai embora. Toque de novo para tirar.`,
      );
    }
    setConfirming(undefined);
    const folder = library.buttons[id].opens;
    onCommit(removeButton(library, id));
    if (folder === boardId) onBoard(library.home);
    setNotice(`“${label}” foi tirada. Use Desfazer para trazer de volta.`);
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
        <div className="title-actions">
          <button type="button" className="outline" disabled={!canUndo} onClick={onUndo}>
            Desfazer
          </button>
          <button type="button" className="primary" onClick={newFigure}>
            Nova figura
          </button>
        </div>
      </div>
      <div className="tab-group">
        <span className="tab-label" id="boards-label">
          Prancha
        </span>
        <div className="tabs" role="group" aria-label="Prancha">
          {Object.values(library.boards).map((b) => (
            <button
              key={b.id}
              type="button"
              aria-pressed={b.id === boardId}
              onClick={() => {
                // com uma figura na mão, trocar de aba leva ela junto
                setConfirming(undefined);
                setNotice('');
                onBoard(b.id);
              }}
            >
              {b.name}
            </button>
          ))}
        </div>
      </div>
      <div className="tab-group">
        <span className="tab-label">O que fazer</span>
        <div className="modes" role="group" aria-label="O que fazer">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={m.id === mode}
              onClick={() => {
                setMoving(undefined);
                setConfirming(undefined);
                setNotice('');
                setMode(m.id);
              }}
            >
              {m.name}
            </button>
          ))}
        </div>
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
        {missingOriginals(library).length > 0 && (
          <button
            type="button"
            className="outline"
            onClick={() => onCommit(restoreOriginals(library))}
          >
            Trazer de volta as originais ({missingOriginals(library).length})
          </button>
        )}
      </div>
      {moving && (
        <p className="moving-bar" role="status">
          Movendo “{movingLabel}”
          {moving.boardId === boardId ? '' : ` de ${library.boards[moving.boardId].name}`}. Escolha
          o lugar nesta prancha ou troque de aba.{' '}
          <button type="button" className="link" onClick={() => setMoving(undefined)}>
            Cancelar
          </button>
        </p>
      )}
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
                : mode === 'remove'
                  ? 'Tirar'
                  : 'Editar';
          return (
            <button
              key={index}
              type="button"
              data-hidden={off}
              data-empty={!button}
              data-moving={moving?.boardId === boardId && moving.index === index}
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
