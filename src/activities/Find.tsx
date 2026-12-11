import { useEffect, useState } from 'react';
import { symbolUrl } from '../app/symbols';
import { WORDS } from '../data/content';
import { folderPictures, type Picture } from '../data/pictures';
import { BackButton } from '../ui/BackButton';
import { useChild } from '../ui/context';
import { findRounds } from './rounds';

const named = (p: Picture) => [WORDS[p.id]?.article, p.speech || p.label].filter(Boolean).join(' ');

/** Mockup 13: sem som de erro; depois de dois enganos, a certa ganha destaque. */
export function Find({ onBack }: { onBack: () => void }) {
  const { library, src, text, speak } = useChild();
  const pool = () => folderPictures(library, ['comidas', 'brinquedos']);
  const [rounds, setRounds] = useState(() => findRounds(pool()));
  const [number, setNumber] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [right, setRight] = useState(false);
  const round = rounds[number];
  const answer = round?.options[round.target];
  const question = answer ? `cadê ${named(answer)}?` : '';

  useEffect(() => {
    if (!right) return;
    const next = window.setTimeout(() => {
      setWrong([]);
      setRight(false);
      if (number + 1 < rounds.length) return setNumber(number + 1);
      setRounds(findRounds(pool()));
      setNumber(0);
    }, 2200);
    return () => window.clearTimeout(next);
  }, [right]);

  // a pergunta é falada a cada rodada nova
  useEffect(() => {
    if (question) speak(question);
  }, [question]);

  function choose(index: number) {
    if (right || !answer) return;
    if (index === round.target) {
      speak(`isso! ${named(answer)}`);
      return setRight(true);
    }
    speak(question);
    setWrong([...wrong, index]);
  }

  return (
    <main className="child find">
      <div className="child-head floating">
        <BackButton label="Voltar para as atividades" onBack={onBack} />
      </div>
      {!answer && <div className="child-body">É preciso ter pelo menos 3 figuras visíveis.</div>}
      {answer && (
        <div className="child-body">
          <button type="button" className="big question" onClick={() => speak(question)}>
            <img src={symbolUrl('curio-cantando')} alt="" />
            {text(right ? `isso! ${named(answer)}` : question)}
          </button>
          <div className="line">
            {round.options.map((option, index) => (
              <button
                key={option.id}
                type="button"
                className="card option"
                aria-label={option.label}
                data-state={
                  right && index === round.target
                    ? 'right'
                    : right || wrong.includes(index)
                      ? 'dim'
                      : wrong.length >= 2 && index === round.target
                        ? 'hint'
                        : undefined
                }
                onClick={() => choose(index)}
              >
                <img src={src(option)} alt="" />
              </button>
            ))}
          </div>
          <div className="steps" aria-label={`Pergunta ${number + 1} de ${rounds.length}`}>
            {rounds.map((_, index) => (
              <span key={index} data-on={index <= number} />
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
