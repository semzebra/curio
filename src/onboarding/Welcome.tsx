import { useState } from 'react';
import { symbolUrl } from '../app/symbols';
import { vocabulary } from '../data/vocabulary';
import './onboarding.css';

type Props = { onDone: (mode: 'start' | 'all' | null) => void };

/** Mockups 15 e 16: só no primeiro acesso. */
export function Welcome({ onDone }: Props) {
  const [step, setStep] = useState<'welcome' | 'grid'>('welcome');
  const [mode, setMode] = useState<'start' | 'all'>('start');

  if (step === 'welcome') {
    return (
      <main className="welcome">
        <img src={symbolUrl('curio-cantando')} alt="Curió, o mascote, cantando" />
        <div>
          <h1>curió</h1>
          <p className="slogan">Cada figura ganha voz.</p>
          <p className="note">
            Funciona sem internet, sem conta e sem anúncios. O que você cadastrar fica neste
            aparelho.
          </p>
          <button type="button" className="primary" onClick={() => setStep('grid')}>
            Preparar o aparelho
          </button>
          <button type="button" className="link" onClick={() => onDone(null)}>
            Experimentar antes
          </button>
        </div>
      </main>
    );
  }

  const options = [
    { id: 'start', title: 'Começo · 9 figuras', sub: 'Poucas escolhas visíveis de cada vez.' },
    { id: 'all', title: 'Todas · 18 figuras', sub: 'Núcleo completo e três pastas.' },
  ] as const;
  return (
    <main className="pick-grid">
      <div className="options">
        <h1>Quantas figuras no começo?</h1>
        <p>As posições não mudam. Ao liberar mais, as figuras aparecem nos espaços vazios.</p>
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            className="option-card"
            aria-pressed={mode === option.id}
            onClick={() => setMode(option.id)}
          >
            <strong>{option.title}</strong>
            <span>{option.sub}</span>
          </button>
        ))}
        <button type="button" className="primary" onClick={() => onDone(mode)}>
          Continuar
        </button>
      </div>
      <div className="preview" aria-hidden="true">
        {vocabulary.boards[vocabulary.home].cells.flat().map((id, index) => (
          <span
            key={index}
            className="cell"
            data-class={id ? vocabulary.buttons[id].wordClass : undefined}
            data-off={mode === 'start' && !vocabulary.starter.includes(id ?? '')}
          />
        ))}
      </div>
    </main>
  );
}
