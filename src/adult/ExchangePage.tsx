import { useMemo, useState } from 'react';
import { symbolUrl } from '../app/symbols';
import type { Media } from '../data/db';
import { boardsWithRoom, folderBlocker, boardTree, type Library } from '../data/library';
import {
  exportObz,
  importPackage,
  ObfError,
  OBF_LIMITS,
  readObf,
  type ObfPackage,
} from '../data/obf';
import { useChild } from '../ui/context';
import { DRAWINGS } from './drawings';

type Props = {
  onCommit: (library: Library, added: Media[]) => void;
  onUndo: () => void;
  canUndo: boolean;
  onBack: () => void;
};

const KNOWN = new Set(DRAWINGS.map((d) => d.symbol));
const SHOWN = 12;

/** Trocar pranchas com outros aplicativos: exporta e importa .obz (Open Board Format). */
export function ExchangePage({ onCommit, onUndo, canUndo, onBack }: Props) {
  const { library, media } = useChild();
  const [root, setRoot] = useState(library.home);
  const [notice, setNotice] = useState('');
  const [exporting, setExporting] = useState(false);
  const [file, setFile] = useState<{ name: string; pkg: ObfPackage }>();
  const [host, setHost] = useState('');

  const rooms = boardsWithRoom(library).filter((b) => folderBlocker(library, b.id) === null);
  const target = rooms.some((b) => b.id === host)
    ? host
    : (rooms.find((b) => b.id === 'mais-coisas') ?? rooms[0])?.id;

  const preview = useMemo(() => {
    if (!file || !target) return undefined;
    try {
      return { result: importPackage(library, file.pkg, { host: target, knownSymbols: KNOWN }) };
    } catch (error) {
      return { error: error instanceof ObfError ? error.message : 'Não foi possível importar.' };
    }
  }, [file, target, library]);

  async function exportFile() {
    setNotice('');
    setExporting(true);
    try {
      const bytes = await exportObz(library, media, {
        root,
        loadSymbol: async (symbol) => {
          const response = await fetch(symbolUrl(symbol));
          return response.ok ? new Uint8Array(await response.arrayBuffer()) : undefined;
        },
      });
      const name = `curio-pranchas-${new Date().toISOString().slice(0, 10)}.obz`;
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/zip' }));
      link.download = name;
      link.click();
      URL.revokeObjectURL(link.href);
      setNotice(
        `Arquivo salvo nos downloads (${name}). Ele tem dados da criança: guarde com cuidado.`,
      );
    } catch {
      setNotice('Não foi possível criar o arquivo.');
    } finally {
      setExporting(false);
    }
  }

  async function choose(chosen: File | undefined) {
    setNotice('');
    setFile(undefined);
    if (!chosen) return;
    if (chosen.size > OBF_LIMITS.file) {
      return setNotice('O arquivo é grande demais (o limite é 25 MB).');
    }
    try {
      setFile({ name: chosen.name, pkg: readObf(new Uint8Array(await chosen.arrayBuffer())) });
    } catch (error) {
      setNotice(error instanceof ObfError ? error.message : 'Não foi possível ler o arquivo.');
    }
  }

  const report = preview?.result?.report;
  const needsConfirm = !!report && (report.leftOut.length > 0 || report.otherGrid);

  return (
    <div className="exchange">
      <div className="title-row">
        <h1>Trocar pranchas</h1>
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
        Arquivos .obz e .obf seguem o Open Board Format, que outros aplicativos de comunicação
        também usam. Nada é enviado pela internet: o arquivo é criado e lido neste aparelho.
      </p>
      <p role="status" className="notice">
        {notice}
      </p>

      <section className="theme" aria-label="Exportar">
        <h2>Exportar</h2>
        <label className="field">
          O que levar
          <select value={root} onChange={(event) => setRoot(event.target.value)}>
            <option value={library.home}>Todas as pranchas</option>
            {boardTree(library)
              .filter((b) => b.id !== library.home)
              .map((b) => (
                <option key={b.id} value={b.id}>
                  {'— '.repeat(b.depth)}Só a pasta {b.name}
                </option>
              ))}
          </select>
        </label>
        <p className="warning-text">
          O arquivo leva figuras, desenhos, fotos e vozes gravadas: são dados da criança. Mande só a
          quem cuida dela e não publique na internet.
        </p>
        <button
          type="button"
          className="primary"
          disabled={exporting}
          onClick={() => void exportFile()}
        >
          Entendi, exportar .obz
        </button>
      </section>

      <section className="theme" aria-label="Importar">
        <h2>Importar</h2>
        <p className="muted">
          O conteúdo entra sempre como uma pasta nova. Nada do que existe é trocado ou movido.
        </p>
        <label className="button">
          Escolher arquivo .obf ou .obz
          <input
            type="file"
            accept=".obf,.obz,application/zip,application/json"
            className="visually-hidden"
            aria-label="Arquivo de prancha"
            onChange={(event) => {
              void choose(event.target.files?.[0]);
              event.target.value = '';
            }}
          />
        </label>
        {file && !target && <p>Todas as pastas estão cheias. Tire uma figura para abrir espaço.</p>}
        {file && target && (
          <label className="field">
            Em qual pasta?
            <select value={target} onChange={(event) => setHost(event.target.value)}>
              {rooms.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {preview?.error && <p role="alert">{preview.error}</p>}
        {report && (
          <div className="import-report" role="group" aria-label="O que vai entrar">
            <p>
              <strong>{file!.name}</strong>: {report.boards}{' '}
              {report.boards === 1 ? 'prancha' : 'pranchas'} e {report.buttons}{' '}
              {report.buttons === 1 ? 'figura cabe' : 'figuras cabem'} aqui.
            </p>
            {report.otherGrid && (
              <p>
                Este arquivo usa uma grade diferente de 6 × 3. As figuras ficam na mesma linha e
                coluna de antes, sem reorganizar; o que passa da grade fica de fora.
              </p>
            )}
            {report.leftOut.length > 0 && (
              <>
                <p>
                  <strong>
                    {report.leftOut.length}{' '}
                    {report.leftOut.length === 1 ? 'figura fica' : 'figuras ficam'} de fora:
                  </strong>
                </p>
                <ul>
                  {report.leftOut.slice(0, SHOWN).map((item, i) => (
                    <li key={i}>
                      “{item.label}” em {item.board}: {item.reason}
                    </li>
                  ))}
                  {report.leftOut.length > SHOWN && (
                    <li>e mais {report.leftOut.length - SHOWN}…</li>
                  )}
                </ul>
              </>
            )}
            {report.unreachable > 0 && (
              <p>
                {report.unreachable} prancha(s) do arquivo não estão ligadas à principal e não
                entram.
              </p>
            )}
            {report.warnings.map((warning) => (
              <p key={warning} className="muted">
                {warning}
              </p>
            ))}
            <div className="row">
              <button
                type="button"
                className="primary"
                onClick={() => {
                  onCommit(preview!.result!.library, preview!.result!.media);
                  setFile(undefined);
                  setNotice(
                    'Pasta importada. Use Desfazer para voltar. As figuras aparecem na prancha, na pasta nova.',
                  );
                }}
              >
                {needsConfirm ? 'Importar assim mesmo' : 'Importar como pasta nova'}
              </button>
              <button type="button" className="link" onClick={() => setFile(undefined)}>
                Cancelar
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
