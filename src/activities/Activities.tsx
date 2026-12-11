import { symbolUrl } from '../app/symbols';
import { BackButton } from '../ui/BackButton';
import { useChild } from '../ui/context';

export type Activity = 'find' | 'match' | 'sing';

const CARDS: { id: Activity; symbol: string; name: string; sub: string }[] = [
  { id: 'find', symbol: 'curio', name: 'cadê?', sub: 'ouvir e achar' },
  { id: 'match', symbol: 'blocos', name: 'iguais', sub: 'juntar os pares' },
  { id: 'sing', symbol: 'curio-cantando', name: 'canta comigo', sub: 'ouvir e repetir' },
];

/** Mockup 12. */
export function Activities({
  onOpen,
  onBack,
}: {
  onOpen: (a: Activity) => void;
  onBack: () => void;
}) {
  const { text } = useChild();
  return (
    <main className="child activities">
      <div className="child-head">
        <BackButton onBack={onBack} />
        <h1>{text('brincar e aprender')}</h1>
      </div>
      <div className="child-body">
        <div className="line">
          {CARDS.map((card) => (
            <button
              key={card.id}
              type="button"
              className="card menu"
              onClick={() => onOpen(card.id)}
            >
              <img src={symbolUrl(card.symbol)} alt="" />
              <span>{text(card.name)}</span>
              <small>{card.sub}</small>
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
