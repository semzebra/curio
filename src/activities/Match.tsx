import { useEffect, useState } from 'react';
import { folderPictures } from '../data/pictures';
import { BackButton } from '../ui/BackButton';
import { useChild } from '../ui/context';
import { shuffle } from './rounds';

const PAIRS = 3;

/** "Iguais": todas as figuras à vista; tocar duas iguais junta o par. */
export function Match({ onBack }: { onBack: () => void }) {
  const { library, src, speakPictures } = useChild();
  const deal = () => {
    const chosen = shuffle(folderPictures(library, ['comidas', 'brinquedos'])).slice(0, PAIRS);
    return shuffle([...chosen, ...chosen]);
  };
  const [cards, setCards] = useState(deal);
  const [picked, setPicked] = useState<number>();
  const [found, setFound] = useState<string[]>([]);
  const finished = cards.length > 0 && found.length === cards.length / 2;

  useEffect(() => {
    if (!finished) return;
    const again = window.setTimeout(() => {
      setFound([]);
      setCards(deal());
    }, 2500);
    return () => window.clearTimeout(again);
  }, [finished]);

  function choose(index: number) {
    const card = cards[index];
    if (found.includes(card.id) || index === picked) return;
    speakPictures([card]);
    if (picked !== undefined && cards[picked].id === card.id) {
      setFound([...found, card.id]);
      return setPicked(undefined);
    }
    setPicked(index);
  }

  return (
    <main className="child match">
      <div className="child-head floating">
        <BackButton label="Voltar para as atividades" onBack={onBack} />
      </div>
      <div className="child-body">
        <div className="pairs">
          {cards.map((card, index) => (
            <button
              key={index}
              type="button"
              className="card option"
              aria-label={card.label}
              data-state={found.includes(card.id) ? 'right' : picked === index ? 'hint' : undefined}
              onClick={() => choose(index)}
            >
              <img src={src(card)} alt="" />
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
