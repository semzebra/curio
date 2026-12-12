import type { ReactNode } from 'react';
import { symbolUrl } from '../app/symbols';
import { UpdateNotice } from './UpdateNotice';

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
  children: ReactNode;
};

/** Menu lateral dos mockups 18 a 20. */
export function AdultShell({ page, onPage, onChildMode, canSave, children }: Props) {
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
          <p className="warning" role="alert">
            Não foi possível abrir o armazenamento deste navegador. A prancha funciona, mas nenhuma
            mudança será salva.
          </p>
        )}
        <UpdateNotice />
        {children}
      </div>
    </div>
  );
}
