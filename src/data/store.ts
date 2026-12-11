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
};

const MAX_UNDO = 30;
const LOAD_TIMEOUT_MS = 4000;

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

  useEffect(() => {
    let alive = true;
    const timeout = new Promise<never>((_, reject) => setTimeout(reject, LOAD_TIMEOUT_MS));
    Promise.race([loadData(() => defaultLibrary(legacyMode())), timeout])
      .then(({ library, media, dates }) => {
        if (alive) apply({ library, media: toFiles(media), dates, history: [], canSave: true });
      })
      .catch(() => {
        if (alive)
          apply({
            library: defaultLibrary(legacyMode()),
            media: {},
            dates: {},
            history: [],
            canSave: false,
          });
      });
    return () => {
      alive = false;
    };
  }, [apply]);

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
