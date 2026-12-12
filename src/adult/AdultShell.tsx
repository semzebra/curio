import type { ReactNode } from 'react';
import { symbolUrl } from '../app/symbols';
import type { BackupDates } from '../data/db';
import { UpdateNotice } from './UpdateNotice';
import { backupReminder } from './backupInfo';

export type AdultPage = 'home' | 'board' | 'routine' | 'print' | 'progress' | 'settings';

const MENU: { id: AdultPage; name: string }[] = [
  { id: 'home', name: 'Início' },
  { id: 'board', name: 'Prancha' },
  { id: 'routine', name: 'Rotina' },
  { id: 'print', name: 'Imprimir' },
  { id: 'progress', name: 'Progresso' },
  { id: 'settings', name: 'Ajustes' },
];

type Props = {
  page: AdultPage;
  onPage: (page: AdultPage) => void;
  onChildMode: () => void;
  canSave: boolean;
  problem?: 'slow' | 'failed';
  onRetry: () => void;
  dates: BackupDates;
  onSaveBackup: () => void;
  children: ReactNode;
};

/** Menu lateral dos mockups 18 a 20. */
export function AdultShell({
  page,
  onPage,
  onChildMode,
  canSave,
  problem,
  onRetry,
  dates,
  onSaveBackup,
  children,
}: Props) {
  return (
    <div className="adult">
      <nav aria-label="Área do adulto">
        <div className="brand">
          <img src={symbolUrl('curio')} alt="" />
          <span>curió</span>
        </div>
        {MENU.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-current={page === item.id ? 'page' : undefined}
            onClick={() => onPage(item.id)}
          >
            {item.name}
          </button>
        ))}
        <button type="button" className="primary" onClick={onChildMode}>
          Voltar à criança
        </button>
      </nav>
      <div className="content">
        {!canSave && (
          <div className="warning" role="alert">
            <p>
              {problem === 'slow'
                ? 'Os dados deste aparelho ainda estão abrindo. Suas figuras não foram apagadas: se demorarem, a prancha padrão fica na tela e nada será salvo por enquanto.'
                : 'Não foi possível abrir os dados deste aparelho. Suas figuras não foram apagadas, mas a prancha padrão está na tela e nenhuma mudança será salva.'}
            </p>
            <button type="button" className="outline" onClick={onRetry}>
              Tentar de novo
            </button>
          </div>
        )}
        <UpdateNotice />
        {page !== 'home' && backupReminder(dates, Date.now()) && (
          <div className="warning backup-reminder" role="status">
            <p>
              {backupReminder(dates, Date.now()) === 'never'
                ? 'Você já personalizou o Curió, mas ainda não guardou uma cópia. Se o aparelho quebrar ou for trocado, as figuras e vozes se perdem.'
                : 'A última cópia tem mais de uma semana e há mudanças que ela não leva.'}
            </p>
            <button type="button" className="outline" onClick={onSaveBackup}>
              Salvar cópia agora
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
