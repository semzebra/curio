import { symbolUrl } from '../app/symbols';
import { weekWord } from '../data/content';
import type { BackupDates } from '../data/db';
import { useVoice } from '../speech/useVoice';
import { useChild } from '../ui/context';
import { VoiceHelp } from './VoiceHelp';
import { needsBackup, formatDate, backupReminder, backupMegabytes } from './backupInfo';

export type Shortcut = 'newFigure' | 'firstThen' | 'timer' | 'agenda' | 'calm' | 'pain';

const SHORTCUTS: { id: Shortcut; symbol: string; title: string; sub: string }[] = [
  { id: 'newFigure', symbol: 'mais', title: 'Nova figura', sub: 'Foto, nome e voz' },
  { id: 'firstThen', symbol: 'ir', title: 'Primeiro e depois', sub: 'Preparar uma transição' },
  { id: 'timer', symbol: 'curio-calmo', title: 'Temporizador', sub: 'Avisar quando acaba' },
  { id: 'agenda', symbol: 'escola', title: 'Meu dia', sub: 'Montar a rotina' },
  { id: 'calm', symbol: 'calmo', title: 'Calma', sub: 'Sentimentos e ajuda' },
  { id: 'pain', symbol: 'dor', title: 'Onde dói?', sub: 'Mostrar no corpo' },
];

type Props = {
  dates: BackupDates;
  onShortcut: (shortcut: Shortcut) => void;
  onSaveBackup: () => void;
  /** só existe quando o aparelho tem compartilhamento (celular, tablet) */
  onShareBackup?: () => void;
  onRestore: (file: File) => void;
  message: string;
};

/** Mockup 18. */
export function Home({
  dates,
  onShortcut,
  onSaveBackup,
  onShareBackup,
  onRestore,
  message,
}: Props) {
  const { library, src, settings, media } = useChild();
  const { status: voiceState } = useVoice(settings.voiceURI);
  const size = backupMegabytes(Object.values(media).map((file) => file.blob));
  const week = weekWord();
  const word = library.buttons[week.id];

  return (
    <>
      <h1>Olá! O que vamos preparar hoje?</h1>
      <VoiceHelp status={voiceState} />
      <div className="shortcuts">
        {SHORTCUTS.map((s) => (
          <button key={s.id} type="button" className="panel" onClick={() => onShortcut(s.id)}>
            <img src={symbolUrl(s.symbol)} alt="" />
            <span>
              <strong>{s.title}</strong>
              <small>{s.sub}</small>
            </span>
          </button>
        ))}
      </div>
      <div className="columns">
        {word && (
          <section className="panel">
            <h2>Palavra da semana: {word.label.toLocaleUpperCase('pt-BR')}</h2>
            <div className="tip">
              <img src={src(word)} alt="" />
              <p>
                Mostre a figura enquanto fala: {week.tip}. Espere alguns segundos. Não peça para
                repetir.
              </p>
            </div>
          </section>
        )}
        <section className="panel">
          <h2>Cópia de segurança</h2>
          <p>Suas figuras e vozes ficam só neste aparelho. Guarde uma cópia em outro lugar.</p>
          <p className="muted">
            Para outra pessoa da família usar a mesma prancha: aqui, toque em Enviar cópia; no outro
            aparelho, em Restaurar cópia. Restaurar troca tudo o que está lá, então combinem quem
            edita.
          </p>
          <p className="muted">
            Última cópia: {dates.backupAt ? formatDate(dates.backupAt) : 'nenhuma ainda'}
          </p>
          {needsBackup(dates) && (
            <p className="warning">
              Há mudanças que ainda não estão em nenhuma cópia.
              {backupReminder(dates, Date.now()) ? ' Vale guardar uma agora.' : ''}
            </p>
          )}
          {size >= 1 && (
            <p className="muted">
              Fotos e vozes: cerca de {Math.round(size)} MB
              {size > 100
                ? '. A cópia é grande: em aparelhos simples, salve com o app aberto sozinho.'
                : '.'}
            </p>
          )}
          <div className="row">
            {onShareBackup && (
              <button type="button" className="outline" onClick={onShareBackup}>
                Enviar cópia
              </button>
            )}
            <button type="button" className="outline" onClick={onSaveBackup}>
              Salvar cópia
            </button>
            <label className="button">
              Restaurar cópia
              <input
                type="file"
                accept=".json,application/json"
                className="visually-hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (file) onRestore(file);
                }}
              />
            </label>
          </div>
          <p className="muted" role="status">
            {message}
          </p>
        </section>
      </div>
    </>
  );
}
