import { useState } from 'react';
import { showAll, showStarter, type Library } from '../data/library';
import { HOLD_OPTIONS, REPEAT_OPTIONS, type MenuButton, type Settings } from '../data/settings';
import { isApple } from '../pwa/platform';
import { useAppStatus, useUpdate } from '../pwa/status';
import { clearErrors, errorsAsText, loadErrors } from '../data/errors';
import { say } from '../speech/say';
import { useVoice } from '../speech/useVoice';
import { useChild } from '../ui/context';
import { Slider } from '../ui/Slider';
import { VoiceHelp } from './VoiceHelp';

type Props = {
  settings: Settings;
  onChange: (changes: Partial<Settings>) => void;
  onCommit: (library: Library) => void;
  onVoiceTest: () => void;
};

const seconds = (ms: number) => `${(ms / 1000).toLocaleString('pt-BR')} s`;

export function SettingsScreen({ settings, onChange, onCommit, onVoiceTest }: Props) {
  const { library } = useChild();
  const home = new Set(library.boards[library.home].cells.flat());
  const hiddenHome = library.hidden.filter((id) => home.has(id));
  const all = hiddenHome.length === 0;
  const starter = showStarter(library).hidden.filter((id) => home.has(id));
  const atStart =
    hiddenHome.length === starter.length && starter.every((id) => hiddenHome.includes(id));
  const { voices, voice, status: voiceState } = useVoice(settings.voiceURI);
  const status = useAppStatus();
  const { update, checkUpdate, applyUpdate } = useUpdate();
  const [errors, setErrors] = useState(loadErrors);
  const [copied, setCopied] = useState('');

  return (
    <div className="settings">
      <h1>Ajustes</h1>

      <section>
        <h2>Figuras</h2>
        <fieldset>
          <legend>Quantas aparecem na prancha inicial</legend>
          <label>
            <input
              type="radio"
              name="mode"
              checked={atStart}
              onChange={() => onCommit(showStarter(library))}
            />
            Começo: 9 figuras
          </label>
          <label>
            <input
              type="radio"
              name="mode"
              checked={all}
              onChange={() => onCommit(showAll(library, library.home))}
            />
            Todas: 18 figuras
          </label>
          <p>
            As posições não mudam. No começo, as pastas Brinquedos e Sentir (onde está “dor”) ficam
            escondidas.
          </p>
        </fieldset>
        <label className="check">
          <input
            type="checkbox"
            checked={settings.uppercase}
            onChange={(e) => onChange({ uppercase: e.target.checked })}
          />
          Letras maiúsculas
        </label>
      </section>

      <section>
        <h2>Botão “Atividades” na prancha</h2>
        <label>
          Como ele responde
          <select
            value={settings.menuButton}
            onChange={(e) => onChange({ menuButton: e.target.value as MenuButton })}
          >
            <option value="tap">com um toque</option>
            <option value="hold">só segurando 1 s</option>
            <option value="hidden">não mostrar</option>
          </select>
        </label>
        <p>
          Sem o botão, um cadeado aparece no canto inferior direito: segure por 2 segundos para
          entrar na área do adulto.
        </p>
      </section>

      <section>
        <h2>Voz</h2>
        <VoiceHelp status={voiceState} />
        <label>
          Voz
          <select
            value={voice?.voiceURI ?? ''}
            onChange={(e) => onChange({ voiceURI: e.target.value })}
          >
            {voices.length === 0 && <option value="">voz padrão do aparelho</option>}
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name} · {v.localService ? 'no aparelho' : 'pela internet'}
              </option>
            ))}
          </select>
        </label>
        <label>
          Velocidade: {settings.rate.toFixed(1)}
          <Slider
            min={0.5}
            max={1.2}
            step={0.1}
            value={settings.rate}
            onChange={(e) => onChange({ rate: Number(e.target.value) })}
          />
        </label>
        <div className="row">
          <button
            type="button"
            onClick={() => say([{ text: 'eu quero água' }], { voice, rate: settings.rate })}
          >
            Ouvir exemplo
          </button>
          <button type="button" onClick={onVoiceTest}>
            Teste de voz e relatório
          </button>
        </div>
      </section>

      <section>
        <h2>Toque</h2>
        <label>
          Segurar para a figura responder
          <select
            value={settings.holdMs}
            onChange={(e) => onChange({ holdMs: Number(e.target.value) })}
          >
            {HOLD_OPTIONS.map((ms) => (
              <option key={ms} value={ms}>
                {ms === 0 ? 'não precisa segurar' : seconds(ms)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Ignorar toques repetidos
          <select
            value={settings.repeatMs}
            onChange={(e) => onChange({ repeatMs: Number(e.target.value) })}
          >
            {REPEAT_OPTIONS.map((ms) => (
              <option key={ms} value={ms}>
                {ms === 0 ? 'não ignorar' : `durante ${seconds(ms)}`}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section>
        <h2>Manter a criança no Curió</h2>
        <p>
          Num celular, uma ligação ou uma notificação tira a criança do app. Fixe a tela e ligue o
          “Não perturbe” antes de entregar o aparelho.
        </p>
        <h3>Android</h3>
        <p>Os nomes dos menus mudam um pouco entre aparelhos.</p>
        <ol>
          <li>Abra Configurações e procure por “fixar tela” ou “fixar apps”.</li>
          <li>Ative a opção e, se houver, a de pedir o PIN para soltar.</li>
          <li>Abra o Curió, abra a lista de apps recentes, toque no ícone e escolha “Fixar”.</li>
        </ol>
        <h3>iPhone e iPad</h3>
        <ol>
          <li>Abra Ajustes, Acessibilidade, Acesso Guiado, e ligue o Acesso Guiado.</li>
          <li>Defina um código para sair.</li>
          <li>Com o Curió aberto, clique três vezes no botão lateral e toque em “Iniciar”.</li>
        </ol>
      </section>

      <section>
        <h2>Aplicativo</h2>
        <p>
          Software livre, licença GPL-3.0.{' '}
          <a href="https://github.com/semzebra/curio" target="_blank" rel="noreferrer">
            Código-fonte e contribuições
          </a>
        </p>
        <p>
          Versão {__APP_VERSION__} ·{' '}
          {status.offlineReady ? 'pronto para usar sem internet' : 'preparando uso sem internet'} ·{' '}
          {status.persisted ? 'dados protegidos' : 'dados ainda não protegidos'}
        </p>
        <p className="muted" role="status">
          {update.ready
            ? 'Há uma versão nova pronta para entrar.'
            : update.checking
              ? 'Procurando versão nova…'
              : update.checkedAt
                ? `Você está na versão mais recente. Última busca às ${new Date(update.checkedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}.`
                : 'O app procura versão nova sozinho quando há internet.'}
        </p>
        <div className="row">
          {update.ready ? (
            <button type="button" className="primary" onClick={applyUpdate}>
              Atualizar agora
            </button>
          ) : (
            <button type="button" disabled={update.checking} onClick={checkUpdate}>
              Procurar atualização
            </button>
          )}
        </div>
        {!status.installed && !status.install && (
          <p>
            Para instalar:{' '}
            {isApple()
              ? 'abra no Safari, toque em Compartilhar e em “Adicionar à Tela de Início”.'
              : 'no Chrome, toque no menu ⋮ e em “Instalar app” ou “Adicionar à tela inicial”.'}{' '}
            O primeiro acesso baixa cerca de 1 MB; depois, funciona sem internet.
          </p>
        )}
        <div className="row">
          {status.install && (
            <button type="button" onClick={status.install}>
              Instalar no aparelho
            </button>
          )}
          <button type="button" onClick={() => onChange({ pin: '' })}>
            Trocar código
          </button>
        </div>
        <p>
          Se o código for trocado, o novo será pedido na próxima vez que a área do adulto for
          aberta.
        </p>
      </section>

      <section>
        <h2>Se algo der errado</h2>
        <p>
          O app guarda aqui, só neste aparelho, os últimos problemas que aconteceram. Nada é enviado
          sozinho: se precisar de ajuda, copie e mande a quem está ajudando.
        </p>
        {errors.length === 0 ? (
          <p className="muted">Nenhum problema registrado.</p>
        ) : (
          <ul className="error-log">
            {errors.map((e) => (
              <li key={`${e.at}-${e.message}`}>
                <time>{new Date(e.at).toLocaleString('pt-BR')}</time> {e.message}
              </li>
            ))}
          </ul>
        )}
        <div className="row">
          <button
            type="button"
            disabled={errors.length === 0}
            onClick={() =>
              void navigator.clipboard
                ?.writeText(errorsAsText(errors, __APP_VERSION__, navigator.userAgent))
                .then(() => setCopied('Copiado.'))
                .catch(() => setCopied('Não foi possível copiar.'))
            }
          >
            Copiar registro
          </button>
          <button
            type="button"
            disabled={errors.length === 0}
            onClick={() => {
              clearErrors();
              setErrors([]);
              setCopied('');
            }}
          >
            Apagar registro
          </button>
        </div>
        <p className="muted" role="status">
          {copied}
        </p>
      </section>
    </div>
  );
}
