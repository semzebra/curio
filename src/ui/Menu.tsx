import { symbolUrl } from '../app/symbols';
import { AdultButton } from './AdultButton';
import { BackButton } from './BackButton';
import { useChild } from './context';

export type MenuItem = 'agenda' | 'firstThen' | 'timer' | 'calm' | 'pain' | 'activities';

const ITEMS: { id: MenuItem; symbol: string; name: string }[] = [
  { id: 'agenda', symbol: 'escola', name: 'meu dia' },
  { id: 'firstThen', symbol: 'ir', name: 'primeiro e depois' },
  { id: 'timer', symbol: 'curio-calmo', name: 'temporizador' },
  { id: 'calm', symbol: 'calmo', name: 'como estou' },
  { id: 'pain', symbol: 'dor', name: 'onde dói?' },
  { id: 'activities', symbol: 'blocos', name: 'brincar' },
];

type Props = { onOpen: (item: MenuItem) => void; onAdult: () => void; onBack: () => void };

/** Tudo o que se usa durante o dia, sem código. */
export function Menu({ onOpen, onAdult, onBack }: Props) {
  const { text } = useChild();
  return (
    <main className="child">
      <div className="child-head">
        <BackButton onBack={onBack} />
        <h1>{text('o que vamos fazer?')}</h1>
        <AdultButton label="Área do adulto" onClick={onAdult} />
      </div>
      <div className="child-body">
        <div className="menu-cards">
          {ITEMS.map((item) => (
            <button key={item.id} type="button" className="card" onClick={() => onOpen(item.id)}>
              <img src={symbolUrl(item.symbol)} alt="" />
              <span>{text(item.name)}</span>
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
