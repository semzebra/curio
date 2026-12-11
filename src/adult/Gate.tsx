import { useState } from 'react';
import { usePress } from '../input/usePress';

const FORGOT_HOLD_MS = 10_000;

type Props = {
  pin: string;
  onCreate: (pin: string) => void;
  onEnter: () => void;
  onForgot: () => void;
  onCancel: () => void;
};

/** Código de 4 dígitos. Na primeira vez, é criado e confirmado. */
export function Gate({ pin, onCreate, onEnter, onForgot, onCancel }: Props) {
  const [typed, setTyped] = useState('');
  const [first, setFirst] = useState('');
  const [message, setMessage] = useState('');
  const forgot = usePress(() => {
    onForgot();
    setTyped('');
    setMessage('Código apagado. Crie um novo.');
  }, FORGOT_HOLD_MS);

  const title = pin ? 'Digite o código' : first ? 'Repita o código' : 'Crie um código de 4 números';

  function press(digit: string) {
    const next = typed + digit;
    setMessage('');
    if (next.length < 4) return setTyped(next);
    setTyped('');
    if (pin) {
      if (next === pin) onEnter();
      else setMessage('Código incorreto.');
    } else if (!first) {
      setFirst(next);
    } else if (next === first) {
      onCreate(next);
    } else {
      setFirst('');
      setMessage('Os códigos não são iguais. Comece de novo.');
    }
  }

  return (
    <main className="gate">
      <svg className="gate-lock" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="5" y="11" width="14" height="9" rx="2" />
        <path d="M8 11V8a4 4 0 0 1 8 0v3" />
      </svg>
      <h1>Área do adulto</h1>
      <p>{title}</p>
      <p className="dots" aria-label={`${typed.length} de 4 números digitados`}>
        {'●'.repeat(typed.length) + '○'.repeat(4 - typed.length)}
      </p>
      <p role="alert">{message}</p>
      <div className="keys">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((digit) => (
          <button key={digit} type="button" onClick={() => press(digit)}>
            {digit}
          </button>
        ))}
      </div>
      <button type="button" className="primary" onClick={onCancel}>
        Voltar
      </button>
      {pin && (
        <button
          type="button"
          className="link"
          data-pressing={forgot.pressing}
          {...forgot.handlers}
          onClick={undefined}
        >
          {forgot.pressing ? 'Continue segurando…' : 'Esqueci o código (segure por 10 segundos)'}
        </button>
      )}
    </main>
  );
}
