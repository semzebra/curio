import { useRef, useState, useSyncExternalStore } from 'react';
import { symbolUrl } from '../app/symbols';
import { visibleCells } from '../data/library';
import { recordUse } from '../data/usage';
import type { BoardButton } from '../data/vocabulary';
import { createTapFilter } from '../input/tapFilter';
import { usePress } from '../input/usePress';
import { useChild } from '../ui/context';
import { Cell } from './Cell';
import { chooseShape } from './shape';
import './board.css';

const MAX_WORDS = 6;
const LOCK_HOLD_MS = 2000;
const MENU_HOLD_MS = 1000;
const readShape = () => chooseShape(window.innerWidth, window.innerHeight);
let lastShape = readShape();
/** Troca de formato só quando a medida muda; mantém a mesma referência entre leituras. */
const currentShape = () => {
  const next = readShape();
  const same =
    next.columns === lastShape.columns &&
    next.stacked === lastShape.stacked &&
    Math.round(next.cell) === Math.round(lastShape.cell);
  if (!same) lastShape = next;
  return lastShape;
};
const useShape = () =>
  useSyncExternalStore((onChange) => {
    window.addEventListener('resize', onChange);
    return () => window.removeEventListener('resize', onChange);
  }, currentShape);

/** A frase guarda ids: uma figura editada aparece atualizada. */
export type Sentence = string[];

type Props = {
  sentence: Sentence;
  onSentence: (sentence: Sentence) => void;
  onAdult: () => void;
  onMenu: () => void;
  onFullSentence: () => void;
};

export function BoardScreen({ sentence, onSentence, onAdult, onMenu, onFullSentence }: Props) {
  const { library, settings, src, text, speakPictures } = useChild();
  const [boardId, setBoardId] = useState(library.home);
  const [selected, setSelected] = useState<string>();
  const filter = useRef(createTapFilter());
  const shape = useShape();
  const { uppercase, holdMs, repeatMs, menuButton } = settings;
  const words = sentence.flatMap((id) => library.buttons[id] ?? []);

  function goTo(id: string) {
    setBoardId(id);
    setSelected(undefined);
    filter.current.pause(repeatMs);
  }

  function choose(button: BoardButton) {
    if (!filter.current.accept(button.id, repeatMs)) return;
    speakPictures([button]);
    if (button.opens) return goTo(button.opens);
    recordUse(button.label);
    setSelected(button.id);
    onSentence([...sentence, button.id].slice(-MAX_WORDS));
  }

  const home = usePress(() => {
    if (filter.current.accept('@home', repeatMs)) goTo(library.home);
  }, holdMs);
  const erase = usePress(() => {
    if (!filter.current.accept('@erase', repeatMs)) return;
    setSelected(undefined);
    onSentence(sentence.slice(0, -1));
  }, holdMs);
  const speakAll = usePress(() => {
    if (!filter.current.accept('@speak', repeatMs)) return;
    if (words.length) speakPictures(words);
  }, holdMs);
  const enlarge = usePress(() => {
    if (words.length) onFullSentence();
  }, holdMs);
  const menuHold = menuButton === 'hold' ? Math.max(MENU_HOLD_MS, holdMs) : holdMs;
  const menu = usePress(onMenu, menuHold);
  // sem o botão Atividades, o cadeado é o caminho; sempre exige segurar
  const lock = usePress(onAdult, LOCK_HOLD_MS);

  const cells = visibleCells(library, boardId);
  const ordered = shape.order.map((i) => (i === null ? null : cells[i]));

  return (
    <div
      className="board-screen"
      data-stacked={shape.stacked}
      style={
        {
          '--columns': shape.columns,
          '--rows': shape.rows,
          '--cell': `${Math.round(shape.cell)}px`,
        } as React.CSSProperties
      }
    >
      <div className="bar">
        <button type="button" className="control home" aria-label="Início" {...home.handlers}>
          <img src={symbolUrl('casa')} alt="" draggable={false} />
        </button>
        {menuButton !== 'hidden' && (
          <button
            type="button"
            className="control menu-button"
            aria-label="Atividades"
            data-pressing={menu.pressing}
            style={{ '--hold': `${menuHold}ms` } as React.CSSProperties}
            {...menu.handlers}
          >
            <img src={symbolUrl('curio-cantando')} alt="" draggable={false} />
            <span>{text('atividades')}</span>
          </button>
        )}
        <div className="sentence-box">
          <ol className="sentence" aria-label="Frase" aria-live="polite">
            {words.length === 0 && (
              <li className="waiting" aria-hidden="true">
                <img src={symbolUrl('curio')} alt="" draggable={false} />
              </li>
            )}
            {words.map((button, index) => (
              <li key={`${index}-${button.id}`}>
                <img src={src(button)} alt="" draggable={false} />
                <span>{text(button.label)}</span>
              </li>
            ))}
          </ol>
          {words.length > 0 && (
            <button
              type="button"
              className="enlarge"
              aria-label="Mostrar a frase grande"
              {...enlarge.handlers}
            />
          )}
        </div>
        <button type="button" className="control" aria-label="Apagar a última" {...erase.handlers}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 5h11v14H9l-6-7z" />
            <path d="M12 9l5 6M17 9l-5 6" />
          </svg>
        </button>
        <button
          type="button"
          className="control speak"
          aria-label="Falar a frase"
          {...speakAll.handlers}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 9h4l5-4v14l-5-4H4z" />
            <path d="M16 9q2 3 0 6M18.5 6.5q4 5.5 0 11" />
          </svg>
          <span>{text('falar')}</span>
        </button>
      </div>

      <div className="grid" data-board={boardId}>
        {ordered.map((button, index) =>
          button ? (
            <Cell
              key={`${boardId}-${button.id}`}
              button={button}
              image={src(button)}
              uppercase={uppercase}
              holdMs={holdMs}
              selected={selected === button.id}
              onPress={choose}
            />
          ) : (
            <div key={`${boardId}-empty-${index}`} aria-hidden="true" />
          ),
        )}
      </div>

      {menuButton === 'hidden' && (
        <button
          type="button"
          className="lock"
          data-pressing={lock.pressing}
          aria-label="Área do adulto (segure)"
          {...lock.handlers}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="5" y="11" width="14" height="9" rx="2" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          </svg>
        </button>
      )}
    </div>
  );
}
