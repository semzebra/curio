import { useState } from 'react';
import {
  boardsWithRoom,
  createFolder,
  firstFree,
  folderBlocker,
  revealFigure,
  searchLibrary,
  suggestFolder,
  type Library,
} from '../data/library';
import { useChild } from '../ui/context';
import { findDrawings } from './drawings';

const NEW_FOLDER = '__new__';
const MAX_HITS = 6;

type Props = {
  onCommit: (library: Library) => void;
  onBoard: (id: string) => void;
  /** abre o editor de figura num espaço vazio, com nome e desenho já escolhidos */
  onNewFigure: (boardId: string, index: number, initial: { label: string; symbol: string }) => void;
};

/** "O que a criança quer dizer?": acha a palavra, mostra, ou ajuda a criar. */
export function BoardSearch({ onCommit, onBoard, onNewFigure }: Props) {
  const { library, src } = useChild();
  const [query, setQuery] = useState('');
  const [symbol, setSymbol] = useState<string>();
  const [folder, setFolder] = useState<string>();
  const [newName, setNewName] = useState('');
  const [notice, setNotice] = useState('');
  const wanted = query.trim();
  const hits = wanted.length >= 2 ? searchLibrary(library, wanted) : [];
  const creating = wanted.length >= 2 && hits.length === 0;
  const drawings = creating ? findDrawings(wanted).slice(0, MAX_HITS) : [];
  const chosen = drawings.find((d) => d.symbol === symbol)?.symbol ?? drawings[0]?.symbol;

  const room = boardsWithRoom(library);
  const suggested = suggestFolder(library, chosen ?? '');
  const suggestedHasRoom = room.some((b) => b.id === suggested);
  const target =
    folder && (folder === NEW_FOLDER || room.some((b) => b.id === folder))
      ? folder
      : suggestedHasRoom
        ? suggested
        : (room[0]?.id ?? '');
  const folderName = (id: string) => library.boards[id]?.name ?? '';

  function create() {
    const initial = { label: wanted, symbol: chosen ?? 'curio' };
    if (target !== NEW_FOLDER) return onNewFigure(target, firstFree(library, target), initial);
    const name = newName.trim();
    const host = room.find((b) => folderBlocker(library, b.id) === null);
    if (!name || !host) return setNotice('Escreva o nome da pasta nova.');
    const id = `custom-${crypto.randomUUID()}`;
    const next = createFolder(
      library,
      { boardId: host.id, index: firstFree(library, host.id) },
      { id, label: name, symbol: 'mais-coisas' },
    );
    onCommit(next);
    onNewFigure(id, firstFree(next, id), initial);
  }

  return (
    <section className="board-search" aria-labelledby="search-title">
      <h2 id="search-title">O que a criança quer dizer?</h2>
      <label className="field">
        <span className="visually-hidden">Palavra</span>
        <input
          type="search"
          value={query}
          placeholder="Digite a palavra, por exemplo: banana"
          maxLength={30}
          onChange={(event) => {
            setQuery(event.target.value);
            setNotice('');
          }}
        />
      </label>
      <p role="status" className="notice">
        {notice}
      </p>
      {hits.length > 0 && (
        <ul className="search-hits">
          {hits.slice(0, MAX_HITS).map((hit) => {
            const off = hit.hidden || hit.hiddenFolders.length > 0;
            return (
              <li key={hit.id}>
                <img src={src(library.buttons[hit.id])} alt="" />
                <div>
                  <strong>{hit.label}</strong>
                  <span className="muted">
                    {[...hit.path, hit.label].join(' › ')}
                    {off
                      ? ` · escondida${hit.hiddenFolders.length ? ` (pasta ${hit.hiddenFolders.map((id) => library.buttons[id].label).join(', ')} também)` : ''}`
                      : ' · já aparece para a criança'}
                  </span>
                </div>
                {off ? (
                  <button
                    type="button"
                    className="primary"
                    onClick={() => {
                      onCommit(revealFigure(library, hit.id));
                      setNotice(`“${hit.label}” agora aparece para a criança.`);
                    }}
                  >
                    Mostrar “{hit.label}”
                  </button>
                ) : (
                  <button type="button" className="outline" onClick={() => onBoard(hit.boardId)}>
                    Ver no editor
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {creating && (
        <div className="search-create" role="group" aria-label="Criar figura nova">
          <p>
            Não há “{wanted}” na prancha.{' '}
            {drawings.length > 0
              ? 'Estes desenhos combinam:'
              : 'Não há desenho com esse nome: use uma foto ou escolha outro desenho.'}
          </p>
          {drawings.length > 0 && (
            <div className="row">
              {drawings.map((d) => (
                <button
                  key={d.symbol}
                  type="button"
                  className="outline drawing"
                  aria-pressed={d.symbol === chosen}
                  onClick={() => setSymbol(d.symbol)}
                >
                  <img src={src({ symbol: d.symbol })} alt="" />
                  {d.label}
                </button>
              ))}
            </div>
          )}
          {room.length === 0 ? (
            <p>
              Todas as pastas estão cheias. Tire uma figura que a criança não usa para abrir espaço.
            </p>
          ) : (
            <>
              {!suggestedHasRoom && (
                <p className="muted">
                  A pasta “{folderName(suggested)}” está cheia. Escolha outra ou crie uma nova.
                </p>
              )}
              <label className="field">
                Em qual pasta?
                <select value={target} onChange={(event) => setFolder(event.target.value)}>
                  {room.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                  <option value={NEW_FOLDER}>Uma pasta nova…</option>
                </select>
              </label>
              {target === NEW_FOLDER && (
                <label className="field">
                  Nome da pasta nova
                  <input
                    value={newName}
                    maxLength={30}
                    onChange={(event) => setNewName(event.target.value)}
                  />
                </label>
              )}
              <button type="button" className="primary" onClick={create}>
                {chosen
                  ? `Criar “${wanted}” com este desenho`
                  : `Criar “${wanted}” com foto ou outro desenho`}
              </button>
            </>
          )}
        </div>
      )}
    </section>
  );
}
