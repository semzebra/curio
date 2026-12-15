import { useEffect, useRef, useState } from 'react';
import { boardPath, type Library } from '../data/library';
import { useChild } from '../ui/context';
import './print.css';

/** Largura de uma folha A4 deitada, em px de tela (297 mm a 96 dpi). */
const PAGE_PX = 1123;

const boardTitle = (library: Library, id: string) =>
  id === library.home
    ? 'Prancha inicial'
    : `Pasta ${boardPath(library, id)
        .slice(1)
        .map((step) => step.name)
        .join(' › ')}`;

/** Imprime as pranchas em folhas A4, com as figuras nas mesmas posições da tela. */
export function PrintPage() {
  const { library, src, settings } = useChild();
  const ids = Object.keys(library.boards);
  const [chosen, setChosen] = useState(ids);
  const [withHidden, setWithHidden] = useState(false);
  const [zoom, setZoom] = useState(0.3);
  const holder = useRef<HTMLDivElement>(null);
  const hidden = new Set(library.hidden);

  // a prévia encolhe para caber na largura da tela; ao imprimir, volta ao tamanho real
  useEffect(() => {
    const el = holder.current;
    if (!el) return;
    const update = () => setZoom(Math.min(1, el.clientWidth / PAGE_PX));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const toggle = (id: string) =>
    setChosen((now) => (now.includes(id) ? now.filter((other) => other !== id) : [...now, id]));
  const sheets = ids.filter((id) => chosen.includes(id));

  return (
    <>
      <h1>Imprimir pranchas</h1>
      <section className="panel print-controls">
        <p className="muted">
          Uma folha A4 deitada por prancha, com as figuras nas mesmas posições da tela. Serve para
          levar à escola ou à terapia e como reserva se a bateria acabar. Funciona sem internet.
        </p>
        <fieldset>
          <legend>Quais pranchas</legend>
          {ids.map((id) => (
            <label key={id} className="check">
              <input type="checkbox" checked={chosen.includes(id)} onChange={() => toggle(id)} />
              {boardTitle(library, id)}
            </label>
          ))}
        </fieldset>
        <label className="check">
          <input
            type="checkbox"
            checked={withHidden}
            onChange={(e) => setWithHidden(e.target.checked)}
          />
          Incluir as figuras escondidas
        </label>
        <div className="row">
          <button
            type="button"
            className="primary"
            disabled={sheets.length === 0}
            onClick={() => window.print()}
          >
            Imprimir ou salvar em PDF
          </button>
        </div>
        <p className="muted">
          Na janela que abrir, escolha a impressora ou “Salvar como PDF”. Deixe a escala em 100%.
        </p>
      </section>

      <div className="print-area" ref={holder}>
        <div className="print-pages" style={{ '--zoom': zoom } as React.CSSProperties}>
          {sheets.map((id) => (
            <div key={id} className="print-page">
              <section className="print-sheet" aria-label={`Folha: ${boardTitle(library, id)}`}>
                <header>
                  <strong>{boardTitle(library, id)}</strong>
                  <span>Curió</span>
                </header>
                <div className="print-grid">
                  {library.boards[id].cells.flat().map((cell, index) => {
                    const button = cell ? library.buttons[cell] : undefined;
                    if (!button || (!withHidden && hidden.has(button.id))) {
                      return <div key={index} className="print-empty" aria-hidden="true" />;
                    }
                    const label = settings.uppercase
                      ? button.label.toLocaleUpperCase('pt-BR')
                      : button.label;
                    return (
                      <div key={index} className="cell" data-class={button.wordClass}>
                        <img src={src(button)} alt="" />
                        <span>{label}</span>
                      </div>
                    );
                  })}
                </div>
                <footer>curio.semzebra.com.br</footer>
              </section>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
