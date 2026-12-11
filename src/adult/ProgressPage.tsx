import { useState } from 'react';
import { loadUsage, saveUsage, type Usage } from '../data/usage';
import { formatDate } from './backupInfo';

export function ProgressPage() {
  const [usage, setUsage] = useState(loadUsage);
  const change = (next: Usage) => {
    saveUsage(next);
    setUsage(next);
  };
  const words = Object.entries(usage.counts).sort((a, b) => b[1] - a[1]);
  const top = words[0]?.[1] ?? 1;

  return (
    <>
      <h1>Progresso</h1>
      <section className="panel">
        <label className="check">
          <input
            type="checkbox"
            checked={usage.enabled}
            onChange={(e) =>
              change({ ...usage, enabled: e.target.checked, since: usage.since ?? Date.now() })
            }
          />
          Registrar as palavras usadas na prancha
        </label>
        <p className="muted">
          Fica só neste aparelho. Não mede desempenho e não separa o toque do adulto do da criança.
        </p>
      </section>
      <section className="panel">
        <h2>
          {words.length} {words.length === 1 ? 'palavra usada' : 'palavras usadas'}
          {usage.since ? ` desde ${formatDate(usage.since)}` : ''}
        </h2>
        <ul className="bars">
          {words.map(([word, count]) => (
            <li key={word}>
              <span>{word}</span>
              <i style={{ width: `${(count / top) * 100}%` }} />
              <b>{count}</b>
            </li>
          ))}
        </ul>
        {words.length > 0 && (
          <div className="row">
            <button
              type="button"
              className="outline"
              onClick={() => change({ enabled: usage.enabled, counts: {} })}
            >
              Apagar registro
            </button>
          </div>
        )}
      </section>
    </>
  );
}
