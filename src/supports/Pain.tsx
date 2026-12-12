import { useState } from 'react';
import { symbolUrl } from '../app/symbols';
import { BackButton } from '../ui/BackButton';
import { useChild } from '../ui/context';

/** posição de cada ponto sobre o desenho de 420 × 660 */
const PLACES = [
  // as áreas se encostam sem se sobrepor: no celular deitado o desenho é pequeno
  { name: 'cabeça', article: 'a', box: [156, 2, 108, 102] },
  { name: 'boca', article: 'a', box: [150, 106, 120, 102] },
  { name: 'ouvido', article: 'o', box: [76, 84, 78, 104] },
  { name: 'peito', article: 'o', box: [140, 212, 140, 94] },
  { name: 'barriga', article: 'a', box: [140, 308, 140, 100] },
  { name: 'braço', article: 'o', box: [38, 240, 98, 146] },
  { name: 'perna', article: 'a', box: [140, 414, 140, 220] },
];
const LEVELS = [
  { symbol: 'calmo', name: 'pouco', say: 'um pouco' },
  { symbol: 'triste', name: 'médio', say: 'mais ou menos' },
  { symbol: 'dor', name: 'muito', say: 'muito' },
];

const phrase = (place: number, level?: number) =>
  ['dói', level === undefined ? '' : LEVELS[level].say, PLACES[place].article, PLACES[place].name]
    .filter(Boolean)
    .join(' ');

/** Mockup 11. */
export function Pain({ onBack }: { onBack: () => void }) {
  const { text, speak } = useChild();
  const [place, setPlace] = useState<number>();
  const [level, setLevel] = useState<number>();

  return (
    <main className="child pain">
      <div className="child-head floating">
        <BackButton onBack={onBack} />
      </div>
      <div className="child-body">
        <div className="line wide-gap">
          <div className="body-map">
            <svg viewBox="0 0 420 660" aria-hidden="true">
              <g stroke="#2B2730" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round">
                <path d="M142 232L62 352q-10 22 12 28t34-12l62-92z" fill="#C98B62" />
                <path d="M278 232l80 120q10 22-12 28t-34-12l-62-92z" fill="#C98B62" />
                <path
                  d="M150 420v196q2 26 28 26t26-26l6-150 6 150q0 26 26 26t28-26V420z"
                  fill="#C98B62"
                />
                <path d="M146 394h128l6 106h-60l-10-46-10 46h-60z" fill="#3D84D6" />
                <path d="M140 232q18-32 70-32t70 32l-6 172H146z" fill="#FFCB3D" />
                <circle cx="210" cy="118" r="90" fill="#C98B62" />
                <path d="M122 106C112 10 308 10 298 106c-24-44-152-44-176 0z" fill="#3A2620" />
              </g>
              <circle cx="178" cy="120" r="9" fill="#2B2730" />
              <circle cx="242" cy="120" r="9" fill="#2B2730" />
              <path
                d="M182 160q28 18 56 0"
                fill="none"
                stroke="#2B2730"
                strokeWidth="7"
                strokeLinecap="round"
              />
            </svg>
            {PLACES.map(({ name, box: [x, y, w, h] }, index) => (
              <button
                key={name}
                type="button"
                aria-label={name}
                aria-pressed={place === index}
                style={{
                  left: `${(x / 420) * 100}%`,
                  top: `${(y / 660) * 100}%`,
                  width: `${(w / 420) * 100}%`,
                  height: `${(h / 660) * 100}%`,
                }}
                onClick={() => {
                  setPlace(index);
                  speak(phrase(index, level));
                }}
              />
            ))}
          </div>
          <div className="column start">
            <h1>{text('onde dói?')}</h1>
            <p role="status">{place === undefined ? '' : text(phrase(place, level))}</p>
            <div className="line">
              {LEVELS.map((item, index) => (
                <button
                  key={item.name}
                  type="button"
                  className="card level"
                  aria-pressed={level === index}
                  onClick={() => {
                    setLevel(index);
                    if (place !== undefined) speak(phrase(place, index));
                    else speak(item.say);
                  }}
                >
                  <img src={symbolUrl(item.symbol)} alt="" />
                  <span>{text(item.name)}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
