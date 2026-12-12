import type { VoiceStatus } from '../speech/speech';

/** Aviso para o adulto quando a prancha pode ficar muda. */
export function VoiceHelp({ status }: { status: VoiceStatus }) {
  if (status === 'ok') return null;
  return (
    <div className="warning" role="alert">
      {status === 'none' ? (
        <p>Este aparelho não tem voz em português. A prancha funciona, mas sem som.</p>
      ) : (
        <p>
          As vozes em português deste aparelho só funcionam com internet. Sem internet, a prancha
          fica muda.
        </p>
      )}
      <p>Duas saídas, que podem ser usadas juntas:</p>
      <ul>
        <li>
          No Android, abra Configurações, procure “Saída de texto para voz” e instale a voz em
          português (Brasil). No iPhone, em Ajustes, Acessibilidade, Conteúdo Falado, Vozes.
        </li>
        <li>
          Grave a voz da família em cada figura (Nova figura ou o editor). A gravação não depende da
          voz do aparelho.
        </li>
      </ul>
    </div>
  );
}
