import { useState } from 'react';
import { Activities, type Activity } from '../activities/Activities';
import { Find } from '../activities/Find';
import { Match } from '../activities/Match';
import { Sing } from '../activities/Sing';
import { AdultShell, type AdultPage } from '../adult/AdultShell';
import { BoardEditor } from '../adult/BoardEditor';
import { BoardSearch } from '../adult/BoardSearch';
import { ExchangePage } from '../adult/ExchangePage';
import { ThemesPage } from '../adult/ThemesPage';
import { FigureEditor } from '../adult/FigureEditor';
import { Gate } from '../adult/Gate';
import {
  backupFileName,
  canShareBackup,
  formatDate,
  restoreQuestion,
  shareableFile,
} from '../adult/backupInfo';
import { Home, type Shortcut } from '../adult/Home';
import { PrintPage } from '../adult/PrintPage';
import { ProgressPage } from '../adult/ProgressPage';
import { RoutinePage } from '../adult/RoutinePage';
import { SettingsScreen } from '../adult/SettingsScreen';
import { BoardScreen, type Sentence } from '../board/BoardScreen';
import { FullSentence } from '../board/FullSentence';
import { decodeBackup, encodeBackup } from '../data/backup';
import { showAll, showStarter, type Library } from '../data/library';
import { loadCalm, saveCalm, type Calm as CalmConfig } from '../data/calm';
import { loadRoutine, saveRoutine, type Routine } from '../data/routine';
import { loadSettings, saveSettings, type Settings } from '../data/settings';
import { useStore } from '../data/store';
import { Welcome } from '../onboarding/Welcome';
import { stopSpeaking } from '../speech/say';
import { Agenda } from '../supports/Agenda';
import { Calm } from '../supports/Calm';
import { FirstThen } from '../supports/FirstThen';
import { Pain } from '../supports/Pain';
import { Timer } from '../supports/Timer';
import { ChildContext } from '../ui/context';
import { Menu } from '../ui/Menu';
import { ErrorBoundary } from './ErrorBoundary';
import { VoiceTest } from './VoiceTest';
import '../ui/child.css';
import '../supports/supports.css';
import '../activities/activities.css';
import '../adult/adult.css';

type Support = 'firstThen' | 'agenda' | 'timer' | 'calm' | 'pain';
type Screen =
  | 'board'
  | 'menu'
  | 'full'
  | 'gate'
  | 'adult'
  | 'figure'
  | 'voice'
  | 'activities'
  | Activity
  | Support;

const WELCOMED = 'curio:welcomed';

function firstRun(settings: Settings) {
  try {
    return !settings.pin && !localStorage.getItem(WELCOMED);
  } catch {
    return false;
  }
}

export function App() {
  const store = useStore();
  const [settings, setSettings] = useState(loadSettings);
  const [welcome, setWelcome] = useState(() => firstRun(settings));
  const [routine, setRoutine] = useState(loadRoutine);
  const [calm, setCalm] = useState(loadCalm);
  const [screen, setScreen] = useState<Screen>('board');
  const [page, setPage] = useState<AdultPage>('home');
  /** para onde ir depois do código, e para onde voltar se desistir */
  const [gate, setGate] = useState<{ page: AdultPage; from: Screen }>({
    page: 'home',
    from: 'board',
  });
  const [editing, setEditing] = useState<{
    boardId: string;
    index: number;
    folder: boolean;
    initial?: { label: string; symbol: string };
  }>({ boardId: '', index: 0, folder: false });
  const [sentence, setSentence] = useState<Sentence>([]);
  const [message, setMessage] = useState('');
  const [sub, setSub] = useState<'themes' | 'exchange'>();

  if (!store.state)
    return (
      <p className="opening" role="status">
        Abrindo o Curió…
      </p>
    );
  const { library, media, dates, history, canSave, problem } = store.state;
  const boardId = library.boards[editing.boardId] ? editing.boardId : library.home;

  function change(changes: Partial<Settings>) {
    setSettings((current) => {
      const next = { ...current, ...changes };
      saveSettings(next);
      return next;
    });
  }

  function changeRoutine(changes: Partial<Routine>) {
    setRoutine((current) => {
      const next = { ...current, ...changes };
      saveRoutine(next);
      return next;
    });
  }

  function changeCalm(next: CalmConfig) {
    setCalm(next);
    saveCalm(next);
  }

  function go(next: Screen) {
    stopSpeaking();
    setScreen(next);
  }
  const toBoard = () => go('board');

  function askCode(target: AdultPage, from: Screen) {
    setGate({ page: target, from });
    go('gate');
  }
  function enterAdult() {
    setMessage('');
    setPage(gate.page);
    go('adult');
  }

  const commit = (next: Library) =>
    void store.commit(next).catch(() => setMessage('Não foi possível salvar.'));

  async function makeBackup() {
    const at = Date.now();
    const text = await encodeBackup(
      library,
      settings,
      Object.entries(media).map(([id, file]) => ({ id, blob: file.blob })),
      at,
      routine,
      calm,
    );
    return { text, name: backupFileName(at) };
  }

  async function saveBackup() {
    const { text, name } = await makeBackup();
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    link.download = name;
    link.click();
    URL.revokeObjectURL(link.href);
    await store.markBackup(Date.now());
    setMessage(
      `Cópia salva nos downloads (${name}). Ela tem as fotos e vozes: guarde com cuidado.`,
    );
  }

  /** Abre o compartilhamento do celular (WhatsApp, e-mail, Drive); sem ele, salva nos downloads. */
  async function shareBackup() {
    const { text, name } = await makeBackup();
    const file = shareableFile(text, name);
    if (!file) return saveBackup();
    try {
      await navigator.share({ files: [file], title: 'Cópia do Curió' });
    } catch (error) {
      // desistir da janela de compartilhar não é erro
      if (error instanceof DOMException && error.name === 'AbortError') return;
      return saveBackup();
    }
    await store.markBackup(Date.now());
    setMessage('Cópia enviada. Ela tem as fotos e vozes: mande só a quem cuida da criança.');
  }

  async function restore(file: File) {
    try {
      const backup = decodeBackup(await file.text());
      const date = formatDate(backup.createdAt);
      if (!window.confirm(restoreQuestion(dates, backup.createdAt))) return;
      await store.restore(backup.library, backup.media, backup.createdAt);
      change(backup.settings);
      changeRoutine(backup.routine);
      changeCalm(backup.calm);
      setSentence([]);
      setMessage(`Cópia de ${date} restaurada.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Não foi possível restaurar.');
    }
  }

  function shortcut(id: Shortcut) {
    if (id !== 'newFigure') return go(id);
    // primeiro espaço vazio, começando pela prancha aberta no editor
    const order = [boardId, ...Object.keys(library.boards)];
    const target = order.find((b) => library.boards[b].cells.flat().includes(null));
    if (!target) return setPage('board');
    setEditing({
      boardId: target,
      index: library.boards[target].cells.flat().indexOf(null),
      folder: false,
    });
    setPage('board');
    go('figure');
  }

  function content() {
    if (welcome) {
      return (
        <Welcome
          onDone={(mode) => {
            if (mode) {
              commit(mode === 'all' ? showAll(library, library.home) : showStarter(library));
            }
            localStorage.setItem(WELCOMED, '1');
            setWelcome(false);
          }}
        />
      );
    }
    switch (screen) {
      case 'board':
        return (
          <BoardScreen
            sentence={sentence}
            onSentence={setSentence}
            onAdult={() => askCode('home', 'board')}
            onMenu={() => go('menu')}
            onFullSentence={() => go('full')}
          />
        );
      case 'menu':
        return <Menu onOpen={go} onAdult={() => askCode('home', 'menu')} onBack={toBoard} />;
      case 'full':
        return <FullSentence sentence={sentence} onBack={toBoard} />;
      case 'firstThen':
        return (
          <FirstThen
            routine={routine}
            onBack={toBoard}
            onEdit={() => askCode('routine', 'firstThen')}
          />
        );
      case 'agenda':
        return (
          <Agenda
            routine={routine}
            onChange={changeRoutine}
            onBack={toBoard}
            onEdit={() => askCode('routine', 'agenda')}
          />
        );
      case 'timer':
        return (
          <Timer routine={routine} onBack={toBoard} onEdit={() => askCode('routine', 'timer')} />
        );
      case 'calm':
        return <Calm calm={calm} onBack={toBoard} />;
      case 'pain':
        return <Pain onBack={toBoard} />;
      case 'activities':
        return <Activities onOpen={go} onBack={toBoard} />;
      case 'find':
        return <Find onBack={() => go('activities')} />;
      case 'match':
        return <Match onBack={() => go('activities')} />;
      case 'sing':
        return <Sing onBack={() => go('activities')} />;
      case 'voice':
        return <VoiceTest onClose={() => go('adult')} />;
      case 'gate':
        return (
          <Gate
            pin={settings.pin}
            onCreate={(pin) => {
              change({ pin });
              enterAdult();
            }}
            onEnter={enterAdult}
            onForgot={() => change({ pin: '' })}
            onCancel={() => go(gate.from)}
          />
        );
    }
    return (
      <AdultShell
        page={page}
        canSave={canSave}
        problem={problem}
        onRetry={store.retry}
        dates={dates}
        onSaveBackup={() => void saveBackup()}
        onChildMode={toBoard}
        onPage={(next) => {
          setMessage('');
          setSub(undefined);
          setPage(next);
          go('adult');
        }}
      >
        {screen === 'figure' ? (
          <FigureEditor
            key={`${boardId}-${editing.index}`}
            boardId={boardId}
            index={editing.index}
            newFolder={editing.folder}
            initial={editing.initial}
            onCommit={(next, added) => store.commit(next, added)}
            onClose={() => go('adult')}
          />
        ) : page === 'home' ? (
          <Home
            dates={dates}
            message={message}
            onShortcut={shortcut}
            onSaveBackup={() => void saveBackup()}
            onShareBackup={canShareBackup() ? () => void shareBackup() : undefined}
            onRestore={(file) => void restore(file)}
          />
        ) : page === 'board' && sub === 'exchange' ? (
          <ExchangePage
            onCommit={(next, added) =>
              void store.commit(next, added).catch(() => setMessage('Não foi possível salvar.'))
            }
            onUndo={() => void store.undo()}
            canUndo={history.length > 0}
            onBack={() => setSub(undefined)}
          />
        ) : page === 'board' && sub === 'themes' ? (
          <ThemesPage
            onCommit={commit}
            onUndo={() => void store.undo()}
            canUndo={history.length > 0}
            onOpenBoard={(id) => {
              setEditing({ boardId: id, index: 0, folder: false });
              setSub(undefined);
            }}
            onBack={() => setSub(undefined)}
            onAddMoreThings={() => setSub(undefined)}
          />
        ) : page === 'board' ? (
          <BoardEditor
            onThemes={() => setSub('themes')}
            onExchange={() => setSub('exchange')}
            boardId={boardId}
            onBoard={(id) => setEditing({ boardId: id, index: 0, folder: false })}
            onCommit={commit}
            onUndo={() => void store.undo()}
            canUndo={history.length > 0}
            onFigure={(index, folder = false) => {
              setEditing({ boardId, index, folder });
              go('figure');
            }}
            search={
              <BoardSearch
                onCommit={commit}
                onBoard={(id) => setEditing({ boardId: id, index: 0, folder: false })}
                onNewFigure={(target, index, initial) => {
                  setEditing({ boardId: target, index, folder: false, initial });
                  go('figure');
                }}
              />
            }
          />
        ) : page === 'routine' ? (
          <RoutinePage
            routine={routine}
            onChange={changeRoutine}
            calm={calm}
            onCalm={changeCalm}
            onOpen={go}
          />
        ) : page === 'print' ? (
          <PrintPage />
        ) : page === 'progress' ? (
          <ProgressPage />
        ) : (
          <SettingsScreen
            settings={settings}
            onChange={change}
            onCommit={commit}
            onVoiceTest={() => go('voice')}
          />
        )}
      </AdultShell>
    );
  }

  return (
    <ChildContext.Provider value={{ library, media, settings }}>
      <ErrorBoundary onError={toBoard}>{content()}</ErrorBoundary>
    </ChildContext.Provider>
  );
}
