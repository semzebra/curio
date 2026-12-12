import { useEffect, useMemo, useRef, useState } from 'react';
import { useAppStatus } from '../pwa/status';
import { buildReport, medianDelay, type Attempt } from '../speech/report';
import { portugueseVoices, speak, speechSupported, watchVoices } from '../speech/speech';
import { Slider } from '../ui/Slider';
import { symbolUrl } from './symbols';
import { TEST_WORDS } from './words';

const OUTCOME = {
  unsupported: 'navegador sem voz',
  timeout: 'não começou a falar',
  error: 'erro',
} as const;

export function VoiceTest({ onClose }: { onClose: () => void }) {
  const status = useAppStatus();
  const [allVoices, setAllVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceURI, setVoiceURI] = useState('');
  const [rate, setRate] = useState(0.9);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [copied, setCopied] = useState(false);
  const reportRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => watchVoices(setAllVoices), []);
  const voices = useMemo(() => portugueseVoices(allVoices), [allVoices]);
  const voice = voices.find((v) => v.voiceURI === voiceURI) ?? voices[0];

  async function say(text: string) {
    const result = await speak(text, { voice, rate });
    setCopied(false);
    setAttempts((list) => [
      ...list,
      {
        word: text,
        voice: voice?.name ?? 'voz padrão',
        online: navigator.onLine,
        outcome: result.ok
          ? 'falou'
          : `${OUTCOME[result.reason]}${result.detail ? ` (${result.detail})` : ''}`,
        delayMs: result.ok ? result.delayMs : undefined,
      },
    ]);
  }

  const report = buildReport({
    version: __APP_VERSION__,
    device: navigator.userAgent,
    screen: `${window.screen.width} × ${window.screen.height}, escala ${window.devicePixelRatio}`,
    voices,
    attempts,
  });

  async function copyReport() {
    try {
      await navigator.clipboard.writeText(report);
      setCopied(true);
    } catch {
      reportRef.current?.select();
    }
  }

  const last = attempts.at(-1);
  const median = medianDelay(attempts);

  return (
    <main>
      <header>
        <img src={symbolUrl('curio-cantando')} alt="" width={96} height={96} />
        <div>
          <h1>curió</h1>
          <p>Teste de voz do aparelho</p>
        </div>
        <div className="actions">
          {status.install && (
            <button className="primary" onClick={status.install}>
              Instalar no aparelho
            </button>
          )}
          <button className="primary" onClick={onClose}>
            Voltar aos ajustes
          </button>
        </div>
      </header>

      <ul className="status" aria-label="Situação do app">
        <li data-ok={status.offlineReady}>
          {status.offlineReady ? 'Pronto para usar sem internet' : 'Preparando uso sem internet…'}
        </li>
        <li data-ok={status.installed}>
          {status.installed ? 'Instalado' : 'Aberto pelo navegador'}
        </li>
        <li data-ok={status.persisted === true}>
          {status.persisted ? 'Dados protegidos' : 'Dados ainda não protegidos'}
        </li>
        <li>{status.online ? 'Com internet' : 'Sem internet'}</li>
      </ul>

      {!speechSupported() || voices.length === 0 ? (
        <p className="warning" role="alert">
          Nenhuma voz em português encontrada neste navegador. No Android, abra Configurações,
          procure “Saída de texto para voz” e instale a voz em português (Brasil).
        </p>
      ) : null}

      <section className="controls">
        <label>
          Voz
          <select value={voice?.voiceURI ?? ''} onChange={(e) => setVoiceURI(e.target.value)}>
            {voices.length === 0 && <option value="">voz padrão do aparelho</option>}
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name} · {v.lang} · {v.localService ? 'no aparelho' : 'pela internet'}
              </option>
            ))}
          </select>
        </label>
        <label>
          Velocidade: {rate.toFixed(1)}
          <Slider
            min={0.5}
            max={1.2}
            step={0.1}
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
          />
        </label>
      </section>

      <div className="words">
        {TEST_WORDS.map((word) => (
          <button key={word.text} className="word" onClick={() => say(word.text)}>
            <img src={symbolUrl(word.symbol)} alt="" width={110} height={110} />
            <span>{word.text}</span>
          </button>
        ))}
      </div>

      <section className="result" aria-live="polite">
        <strong>
          {last
            ? `“${last.word}”: ${last.outcome}${last.delayMs === undefined ? '' : ` em ${last.delayMs} ms`}`
            : 'Toque numa figura para ouvir.'}
        </strong>
        {median !== undefined && <span>Mediana: {median} ms</span>}
      </section>

      <section className="report">
        <h2>Como testar</h2>
        <ol>
          <li>Toque em várias figuras e ouça.</li>
          <li>Ative o modo avião, feche o app, abra de novo e repita.</li>
          <li>Copie o relatório antes de fechar, em cada uma das duas vezes.</li>
        </ol>
        <button className="primary" onClick={copyReport}>
          {copied ? 'Relatório copiado' : 'Copiar relatório'}
        </button>
        <textarea
          ref={reportRef}
          readOnly
          rows={8}
          value={report}
          aria-label="Relatório do teste"
        />
      </section>
    </main>
  );
}
