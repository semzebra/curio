import Dexie, { type Table } from 'dexie';
import { mediaIds, parseLibrary, type Library } from './library';

export type Media = { id: string; blob: Blob };
export type BackupDates = { changedAt?: number; backupAt?: number };

const db = new Dexie('curio') as Dexie & {
  kv: Table<{ key: string; value: unknown }, string>;
  media: Table<Media, string>;
};
db.version(1).stores({ kv: 'key', media: 'id' });

export type Loaded = { library: Library; media: Media[]; dates: BackupDates };

/**
 * Lê a prancha salva; na primeira vez, grava a inicial. Um dado ilegível não é
 * sobrescrito: a função falha e o app usa a prancha padrão sem salvar nada.
 */
export function loadData(initial: () => Library): Promise<Loaded> {
  // depois de uma falha ao abrir, o Dexie guarda o erro: fechar deixa tentar de novo
  if (!db.isOpen()) db.close({ disableAutoOpen: false });
  return db.transaction('rw', db.kv, db.media, async () => {
    const saved = await db.kv.get('library');
    let library: Library | null;
    if (saved) {
      library = parseLibrary(saved.value);
      if (!library) throw new Error('prancha salva ilegível');
    } else {
      library = initial();
      await db.kv.put({ key: 'library', value: library });
    }
    // fotos e gravações que ninguém usa mais (o "desfazer" já não vale aqui)
    const used = new Set(mediaIds(library));
    await db.media.filter((m) => !used.has(m.id)).delete();
    const dates = ((await db.kv.get('dates'))?.value ?? {}) as BackupDates;
    return { library, media: await db.media.toArray(), dates };
  });
}

export function saveData(library: Library, media: Media[], dates: BackupDates) {
  return db.transaction('rw', db.kv, db.media, async () => {
    await db.media.bulkPut(media);
    await db.kv.bulkPut([
      { key: 'library', value: library },
      { key: 'dates', value: dates },
    ]);
  });
}

export const saveDates = (dates: BackupDates) => db.kv.put({ key: 'dates', value: dates });

/** Troca tudo pelo conteúdo de uma cópia, de uma vez só. */
export function replaceData(library: Library, media: Media[], dates: BackupDates) {
  return db.transaction('rw', db.kv, db.media, async () => {
    await db.media.clear();
    await saveData(library, media, dates);
  });
}
