import { useCallback, useEffect, useRef, useState } from 'react';
import { loadData, replaceData, saveData, saveDates, type BackupDates, type Media } from './db';
import { defaultLibrary, type Library } from './library';
import { legacyMode } from './settings';

export type MediaFiles = Record<string, { blob: Blob; url: string }>;

type State = {
  library: Library;
  media: MediaFiles;
  dates: BackupDates;
  history: Library[];
  /** falso quando o banco não abriu: a prancha funciona, mas nada é salvo */
  canSave: boolean;
  /** por que não salva: ainda abrindo (aparelho lento) ou falhou de vez */
  problem?: 'slow' | 'failed';
};

const MAX_UNDO = 30;
/** depois disso a criança já ganha a prancha padrão, e os dados seguem sendo esperados */
const SLOW_AFTER_MS = 4000;

const toFiles = (media: Media[]): MediaFiles =>
  Object.fromEntries(media.map((m) => [m.id, { blob: m.blob, url: URL.createObjectURL(m.blob) }]));

export type Store = ReturnType<typeof useStore>;

export function useStore() {
  const [state, setState] = useState<State>();
  const current = useRef<State>(undefined);

  const apply = useCallback((next: State) => {
    current.current = next;
    setState(next);
  }, []);

  const alive = useRef(true);

  const fallback = useCallback(
    (problem: 'slow' | 'failed') => {
      const before = current.current;
      // com a prancha dos dados já na tela, não troca por uma padrão
      if (before?.canSave) return;
      apply({
        library: before?.library ?? defaultLibrary(legacyMode()),
        media: {},
        dates: {},
        history: [],
        canSave: false,
        problem,
      });
    },
    [apply],
  );

  /**
   * Aparelho lento: depois de alguns segundos a criança já tem a prancha padrão,
   * mas os dados continuam sendo esperados e entram quando chegarem.
   */
  const load = useCallback(() => {
    const slow = setTimeout(() => {
      if (alive.current && !current.current) fallback('slow');
    }, SLOW_AFTER_MS);
    loadData(() => defaultLibrary(legacyMode()))
      .then(({ library, media, dates }) => {
        if (alive.current)
          apply({ library, media: toFiles(media), dates, history: [], canSave: true });
      })
      .catch(() => alive.current && fallback('failed'))
      .finally(() => clearTimeout(slow));
  }, [apply, fallback]);

  useEffect(() => {
    alive.current = true;
    load();
    return () => {
      alive.current = false;
    };
  }, [load]);

  /**
   * Mostra na hora e salva em seguida, para toques rápidos não se perderem.
   * Se a gravação falhar, volta ao que estava salvo.
   */
  async function write(library: Library, history: Library[], added: Media[] = []) {
    const before = current.current!;
    if (!before.canSave) throw new Error('sem armazenamento');
    const dates = { ...before.dates, changedAt: Date.now() };
    const media = { ...before.media, ...toFiles(added) };
    apply({ ...before, library, media, dates, history });
    try {
      await saveData(library, added, dates);
    } catch (error) {
      apply(before);
      throw error;
    }
  }

  return {
    state,
    /** tenta abrir os dados de novo, sem recarregar a página */
    retry() {
      if (current.current?.canSave) return;
      apply({ ...current.current!, problem: 'slow' });
      load();
    },
    commit(library: Library, added?: Media[]) {
      const { history, library: previous } = current.current!;
      return write(library, [...history, previous].slice(-MAX_UNDO), added);
    },
    async undo() {
      const { history } = current.current!;
      const previous = history.at(-1);
      if (previous) await write(previous, history.slice(0, -1));
    },
    async markBackup(at: number) {
      const before = current.current!;
      const dates = { ...before.dates, backupAt: at };
      apply({ ...before, dates });
      if (before.canSave) await saveDates(dates);
    },
    async restore(library: Library, media: Media[], savedAt: number) {
      const before = current.current!;
      if (!before.canSave) throw new Error('sem armazenamento');
      const dates = { changedAt: savedAt, backupAt: savedAt };
      await replaceData(library, media, dates);
      Object.values(before.media).forEach((file) => URL.revokeObjectURL(file.url));
      apply({ ...before, library, media: toFiles(media), dates, history: [] });
    },
  };
}
