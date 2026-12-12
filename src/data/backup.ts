/** Cópia de segurança: um único arquivo com prancha, ajustes, rotina, fotos e vozes. */
import type { Media } from './db';
import { mediaIds, parseLibrary, type Library } from './library';
import { DEFAULT_CALM, parseCalm, type Calm } from './calm';
import { parseRoutine, type Routine } from './routine';
import { parseSettings, type Settings } from './settings';

export type Backup = {
  createdAt: number;
  library: Library;
  settings: Omit<Settings, 'pin'>;
  media: Media[];
  routine: Routine;
  calm: Calm;
};

const FORMAT = 1;

/** Em pedaços de múltiplo de 3 bytes, sem montar um texto enorme de uma vez. */
async function toBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i += 0x7ffe) {
    parts.push(btoa(String.fromCharCode(...bytes.subarray(i, i + 0x7ffe))));
  }
  return parts.join('');
}

const fromBase64 = (data: string, type: string) =>
  new Blob([Uint8Array.from(atob(data), (c) => c.charCodeAt(0))], { type });

export async function encodeBackup(
  library: Library,
  settings: Settings,
  media: Media[],
  createdAt: number,
  routine: Routine,
  calm: Calm = DEFAULT_CALM,
): Promise<string> {
  const used = new Set(mediaIds(library));
  // o código do adulto é de cada aparelho e não vai na cópia
  const { pin: _pin, ...rest } = settings;
  return JSON.stringify({
    app: 'curio',
    format: FORMAT,
    createdAt,
    settings: rest,
    library,
    routine,
    calm,
    media: await Promise.all(
      media
        .filter((m) => used.has(m.id))
        .map(async (m) => ({ id: m.id, type: m.blob.type, data: await toBase64(m.blob) })),
    ),
  });
}

/** Lança um erro com mensagem para o adulto se o arquivo não servir. */
export function decodeBackup(text: string): Backup {
  const invalid = new Error('Este arquivo não é uma cópia do Curió ou está danificado.');
  try {
    const data = JSON.parse(text);
    if (data?.app !== 'curio') throw invalid;
    if (data.format !== FORMAT) {
      throw new Error('Esta cópia foi feita por outra versão do Curió. Atualize o aplicativo.');
    }
    const library = parseLibrary(data.library);
    if (!library || typeof data.createdAt !== 'number') throw invalid;
    const media: Media[] = data.media.map((m: Record<string, unknown>) => {
      if (typeof m.id !== 'string' || typeof m.data !== 'string') throw invalid;
      const type = String(m.type);
      if (!/^(image|audio|video)\//.test(type)) throw invalid;
      return { id: m.id, blob: fromBase64(m.data, type) };
    });
    const ids = new Set(media.map((m) => m.id));
    if (!mediaIds(library).every((id) => ids.has(id))) throw invalid;
    const { pin: _pin, ...settings } = parseSettings(JSON.stringify(data.settings));
    return {
      createdAt: data.createdAt,
      library,
      settings,
      media,
      routine: parseRoutine(data.routine),
      calm: parseCalm(data.calm),
    };
  } catch (error) {
    if (error instanceof Error && error.message.includes('Curió')) throw error;
    throw invalid;
  }
}
