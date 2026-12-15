import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  addMoreThings,
  boardPath,
  canAddMoreThings,
  moreThingsCandidates,
  suggestedForMoreThings,
  boardTree,
  folderBlocker,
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

type Props = {
  boardId: string;
  onBoard: (id: string) => void;
  onCommit: (library: Library) => void;
  onUndo: () => void;
  canUndo: boolean;
  onFigure: (index: number, folder?: boolean) => void;
  /** busca de palavras, logo abaixo do título */
  search?: ReactNode;
  onThemes?: () => void;
  onExchange?: () => void;
};

/** Mockup 19, com mover e desfazer. */
export function BoardEditor({
  boardId,
  onBoard,
  onCommit,
  onUndo,
  canUndo,
  onFigure,
  search,
  onThemes,
  onExchange,
}: Props) {
  const { library, src } = useChild();
  const [selected, setSelected] = useState<number>();
  const [several, setSeveral] = useState(false);
  const [adding, setAdding] = useState<string>();
  const [drag, setDrag] = useState<{ from: number; over?: number }>();
  const press = useRef<{ index: number; x: number; y: number; armed: boolean; timer?: number }>(
    undefined,
  );
  const dragged = useRef(false);
  const actions = useRef<HTMLDivElement>(null);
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

  // com a figura escolhida, o foco vai para as ações (teclado e leitor de tela)
  useEffect(() => {
    if (selected !== undefined) actions.current?.querySelector<HTMLElement>('button')?.focus();
  }, [selected]);

  useEffect(() => {
    if (!moving) return;
    const cancel = (event: KeyboardEvent) => event.key === 'Escape' && setMoving(undefined);
    window.addEventListener('keydown', cancel);
    return () => window.removeEventListener('keydown', cancel);
  }, [moving]);

  function tap(index: number) {
    if (dragged.current) return void (dragged.current = false);
    const id = cells[index];
    setNotice('');
    setConfirming(undefined);
    if (moving) {
      const to = { boardId, index };
      const blocker = moveBlocker(library, moving, to);
      if (blocker) return setNotice(blocker);
      const same = moving.boardId === boardId && moving.index === index;
      if (!same) onCommit(moveButton(library, moving, to));
      return setMoving(undefined);
    }
    if (several) {
      if (id) onCommit(toggleHidden(library, id));
      return;
    }
    setSelected(selected === index ? undefined : index);
  }

  function dropOn(from: number, over: number | undefined) {
    if (over === undefined || over === from) return;
    const blocker = moveBlocker(library, { boardId, index: from }, { boardId, index: over });
    if (blocker) return setNotice(blocker);
    onCommit(moveButton(library, { boardId, index: from }, { boardId, index: over }));
  }

  /** Arrastar é um atalho do Mover. No toque, só depois de segurar um instante. */
  function down(event: React.PointerEvent, index: number) {
    if (!cells[index] || moving || event.button > 0) return;
    const touch = event.pointerType === 'touch';
    const current = {
      index,
      x: event.clientX,
      y: event.clientY,
      armed: !touch,
      timer: undefined as number | undefined,
    };
    if (touch) current.timer = window.setTimeout(() => (current.armed = true), 300);
    press.current = current;
  }

  function move(event: React.PointerEvent) {
    const current = press.current;
    if (!current) return;
    const far = Math.hypot(event.clientX - current.x, event.clientY - current.y) > 8;
    if (!drag) {
      if (!far) return;
      if (!current.armed) return void endPress();
      (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
      setSelected(undefined);
      setDrag({ from: current.index });
    }
    const at = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-index]');
    setDrag({ from: current.index, over: at ? Number(at.getAttribute('data-index')) : undefined });
  }

  function endPress() {
    window.clearTimeout(press.current?.timer);
    press.current = undefined;
  }

  function up() {
    if (drag) {
      dragged.current = true;
      dropOn(drag.from, drag.over);
      setDrag(undefined);
      // o clique que vem depois do arrastar não conta como toque
      window.setTimeout(() => (dragged.current = false), 0);
    }
    endPress();
  }

  // enquanto arrasta no toque, a tela não rola
  useEffect(() => {
    if (!drag) return;
    const stop = (event: TouchEvent) => event.preventDefault();
    window.addEventListener('touchmove', stop, { passive: false });
    return () => window.removeEventListener('touchmove', stop);
  }, [drag]);

  function remove(id: string) {
    const blocker = removeBlocker(library, id);
    if (blocker) return setNotice(blocker);
    const label = library.buttons[id].label;
    // núcleo e pastas pedem um segundo toque: some de todas as pranchas
    if ((core.has(id) || library.buttons[id].opens) && confirming !== id) {
      setConfirming(id);
      return setNotice(
        core.has(id)
          ? `“${label}” sai de todas as pranchas. Toque em Confirmar para tirar.`
          : `A pasta “${label}” e a prancha dela vão embora. Toque em Confirmar para tirar.`,
      );
    }
    setConfirming(undefined);
    setSelected(undefined);
    const folder = library.buttons[id].opens;
    onCommit(removeButton(library, id));
    if (folder === boardId) onBoard(library.home);
    setNotice(`“${label}” foi tirada. Use Desfazer para trazer de volta.`);
  }

  function goTo(id: string) {
    // com uma figura na mão, trocar de pasta leva ela junto
    setConfirming(undefined);
    setSelected(undefined);
    setNotice('');
    onBoard(id);
  }

  function newFolder(index: number) {
    const blocker = folderBlocker(library, boardId);
    if (blocker) return setNotice(blocker);
    onFigure(index, true);
  }

  function newFigure() {
    const empty = cells.indexOf(null);
    if (empty >= 0) return onFigure(empty);
    setNotice('Esta prancha está cheia. Escolha uma pasta ou tire uma figura.');
  }

  const chosenId = selected === undefined ? null : cells[selected];
  const chosen = chosenId ? library.buttons[chosenId] : undefined;

  function closeActions() {
    const index = selected;
    setSelected(undefined);
    setConfirming(undefined);
    if (index !== undefined) {
      document.querySelector<HTMLElement>(`.editor-grid [data-index="${index}"]`)?.focus();
    }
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
          {onExchange && (
            <button type="button" className="outline" onClick={onExchange}>
              Trocar pranchas
            </button>
          )}
          {onThemes && (
            <button type="button" className="outline" onClick={onThemes}>
              Temas
            </button>
          )}
        </div>
      </div>
      {search}
      <div className="path" role="navigation" aria-label="Onde você está">
        {boardPath(library, boardId).map((step, i, all) => (
          <span key={step.id}>
            {i > 0 && <span aria-hidden="true"> › </span>}
            {i === all.length - 1 ? (
              <b aria-current="page">{step.name}</b>
            ) : (
              <button type="button" className="link" onClick={() => goTo(step.id)}>
                {step.name}
              </button>
            )}
          </span>
        ))}
      </div>
      {Object.keys(library.boards).length > 1 && (
        <details className="folder-tree">
          <summary>Todas as pastas</summary>
          <ul>
            {boardTree(library).map((item) => (
              <li key={item.id} style={{ paddingLeft: `${item.depth * 20}px` }}>
                <button
                  type="button"
                  className="link"
                  aria-current={item.id === boardId ? 'page' : undefined}
                  onClick={() => goTo(item.id)}
                >
                  {item.name}
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
      <div className="editor-bar">
        <p className="muted">
          Toque numa figura para escolher o que fazer com ela. Arrastar uma figura troca de lugar.{' '}
          <b>
            {visible} de {filled.length} visíveis
          </b>
        </p>
        <button
          type="button"
          className="outline"
          aria-pressed={several}
          onClick={() => {
            setSeveral(!several);
            setSelected(undefined);
            setMoving(undefined);
            setNotice('');
          }}
        >
          Esconder várias
        </button>
        {boardId === library.home && canAddMoreThings(library) && (
          <button
            type="button"
            className="outline"
            onClick={() => setAdding(suggestedForMoreThings(library) ?? '')}
          >
            Adicionar Mais coisas
          </button>
        )}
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
      {adding !== undefined && (
        <div className="moving-bar" role="group" aria-label="Adicionar Mais coisas">
          <p>
            A pasta “Mais coisas” guarda palavras novas sem lotar a prancha. Ela ocupa o lugar de
            uma figura da prancha inicial, e essa figura vai para dentro da pasta. As outras figuras
            ficam onde estão, e o núcleo não muda. Dá para desfazer.
          </p>
          <label className="field">
            Qual figura troca de lugar?
            <select value={adding} onChange={(event) => setAdding(event.target.value)}>
              {moreThingsCandidates(library).map((id) => (
                <option key={id} value={id}>
                  {library.buttons[id].label}
                </option>
              ))}
            </select>
          </label>
          <div className="row">
            <button
              type="button"
              className="primary"
              disabled={!adding}
              onClick={() => {
                const label = library.buttons[adding].label;
                const hiddenFigure = hidden.has(adding);
                onCommit(addMoreThings(library, adding));
                setAdding(undefined);
                setNotice(
                  hiddenFigure
                    ? `A pasta “Mais coisas” entrou no lugar de “${label}” e está escondida, como ela estava. Mostre a pasta quando quiser.`
                    : `A pasta “Mais coisas” entrou no lugar de “${label}”, que agora está dentro dela. Use Desfazer para voltar.`,
                );
              }}
            >
              Adicionar Mais coisas
            </button>
            <button type="button" className="link" onClick={() => setAdding(undefined)}>
              Cancelar
            </button>
          </div>
        </div>
      )}
      {several && (
        <p className="moving-bar" role="status">
          Esconder várias: cada toque numa figura a esconde ou mostra.{' '}
          <button type="button" className="link" onClick={() => setSeveral(false)}>
            Terminar
          </button>
        </p>
      )}
      {moving && (
        <p className="moving-bar" role="status">
          Movendo “{movingLabel}”
          {moving.boardId === boardId ? '' : ` de ${library.boards[moving.boardId].name}`}. Escolha
          o lugar nesta prancha ou vá para outra pasta.{' '}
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
          return (
            <button
              key={index}
              type="button"
              data-index={index}
              data-class={button?.wordClass}
              data-hidden={off}
              data-empty={!button}
              data-selected={selected === index}
              data-moving={moving?.boardId === boardId && moving.index === index}
              data-dragging={drag?.from === index}
              data-over={drag?.over === index && drag.from !== index}
              aria-label={
                button ? `${button.label}${off ? ' (escondida)' : ''}` : `Espaço vazio ${index + 1}`
              }
              aria-expanded={selected === index}
              onClick={() => tap(index)}
              onPointerDown={(event) => down(event, index)}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={() => {
                setDrag(undefined);
                endPress();
              }}
              onContextMenu={(event) => press.current?.armed && event.preventDefault()}
            >
              {button && (
                <>
                  <img src={src(button)} alt="" draggable={false} />
                  <strong>{button.label}</strong>
                </>
              )}
              {!button && <small>+</small>}
            </button>
          );
        })}
      </div>
      {selected !== undefined && (
        <div
          className="figure-actions"
          role="group"
          aria-label={chosen ? `Ações de ${chosen.label}` : 'Espaço vazio'}
          ref={actions}
          onKeyDown={(event) => event.key === 'Escape' && closeActions()}
        >
          <strong>{chosen ? chosen.label : 'Espaço vazio'}</strong>
          {chosen && chosenId ? (
            <>
              <button
                type="button"
                onClick={() => {
                  onCommit(toggleHidden(library, chosenId));
                  closeActions();
                }}
              >
                {hidden.has(chosenId) ? 'Mostrar' : 'Esconder'}
              </button>
              <button type="button" onClick={() => onFigure(selected)}>
                Editar
              </button>
              <button
                type="button"
                onClick={() => {
                  setMoving({ boardId, index: selected });
                  setSelected(undefined);
                  setNotice('');
                }}
              >
                Mover
              </button>
              {chosen.opens && (
                <button type="button" onClick={() => onBoard(chosen.opens!)}>
                  Abrir
                </button>
              )}
              <button type="button" onClick={() => remove(chosenId)}>
                {confirming === chosenId ? 'Confirmar: tirar' : 'Tirar'}
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={() => onFigure(selected)}>
                Nova figura
              </button>
              <button type="button" onClick={() => newFolder(selected)}>
                Nova pasta
              </button>
            </>
          )}
          <button type="button" className="link" onClick={closeActions}>
            Fechar
          </button>
        </div>
      )}
    </>
  );
}
