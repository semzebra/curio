import { useState } from 'react';
import { canAddMoreThings, type Library } from '../data/library';
import { addPack, packStatus, PACKS } from '../data/packs';
import { useChild } from '../ui/context';

type Props = {
  onCommit: (library: Library) => void;
  onUndo: () => void;
  canUndo: boolean;
  /** abre a pasta do pacote no editor */
  onOpenBoard: (id: string) => void;
  onBack: () => void;
  onAddMoreThings: () => void;
};

/** Temas: pacotes de palavras prontos, que entram dentro de "Mais coisas". */
export function ThemesPage({
  onCommit,
  onUndo,
  canUndo,
  onOpenBoard,
  onBack,
  onAddMoreThings,
}: Props) {
  const { library, src } = useChild();
  const [notice, setNotice] = useState('');

  return (
    <div className="themes">
      <div className="title-row">
        <h1>Temas</h1>
        <div className="title-actions">
          <button type="button" className="outline" disabled={!canUndo} onClick={onUndo}>
            Desfazer
          </button>
          <button type="button" className="outline" onClick={onBack}>
            Voltar à prancha
          </button>
        </div>
      </div>
      <p className="muted">
        Cada tema entra dentro da pasta “Mais coisas”, com as figuras escondidas. Depois você mostra
        só as que a criança vai usar, em Prancha.
      </p>
      <p role="status" className="notice">
        {notice}
      </p>
      {!library.boards['mais-coisas'] && (
        <div className="moving-bar" role="group" aria-label="Falta a pasta Mais coisas">
          <p>Os temas entram dentro de “Mais coisas”, que esta prancha ainda não tem.</p>
          {canAddMoreThings(library) && (
            <button type="button" className="primary" onClick={onAddMoreThings}>
              Adicionar Mais coisas
            </button>
          )}
        </div>
      )}
      {PACKS.map((pack) => {
        const status = packStatus(library, pack);
        const complete = status.folder && status.present === status.total;
        return (
          <section key={pack.id} className="theme" aria-label={`Tema ${pack.name}`}>
            <div className="theme-head">
              <img src={src({ symbol: pack.symbol })} alt="" />
              <div>
                <h2>{pack.name}</h2>
                <p className="muted">
                  {pack.words.length} palavras
                  {status.folder ? ` · ${status.present} já estão na prancha` : ''}
                  {pack.reviewed ? '' : ' · vocabulário ainda não revisado por fonoaudiólogo(a)'}
                </p>
              </div>
              <button
                type="button"
                className="primary"
                disabled={!status.ready || complete}
                onClick={() => {
                  onCommit(addPack(library, pack));
                  setNotice(
                    `${pack.name} entrou em Mais coisas, com as figuras escondidas. Use Desfazer para voltar.`,
                  );
                }}
              >
                {complete ? `${pack.name} já está adicionado` : `Adicionar ${pack.name}`}
              </button>
              {status.folder && (
                <button
                  type="button"
                  className="outline"
                  onClick={() => onOpenBoard(`pack-${pack.id}`)}
                >
                  Ver a pasta {pack.name}
                </button>
              )}
            </div>
            <ul className="theme-words">
              {pack.words.map((word) => (
                <li key={word.id}>
                  <img src={src({ symbol: word.symbol })} alt="" />
                  {word.label}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
