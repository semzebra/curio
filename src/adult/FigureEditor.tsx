import { useEffect, useRef, useState } from 'react';
import type { Media } from '../data/db';
import {
  canRemove,
  createFolder,
  removeButton,
  renameFolder,
  saveButton,
  setFolderDrawing,
  WORD_CLASSES,
  type Library,
} from '../data/library';
import type { BoardButton } from '../data/vocabulary';
import { startRecording, type Recording } from '../speech/record';
import { say } from '../speech/say';
import { useVoice } from '../speech/useVoice';
import { useChild } from '../ui/context';
import { PhotoCrop } from './PhotoCrop';
import { PicturePicker } from './PicturePicker';

const MAX_RECORDING_MS = 8000;

/** todos os desenhos que acompanham o app */
const DRAWINGS = Object.keys(import.meta.glob('/public/symbols/*.svg'))
  .map((path) => path.split('/').pop()!.replace('.svg', ''))
  .map((symbol) => ({ id: symbol, symbol, label: symbol.replaceAll('-', ' ') }));

type Props = {
  boardId: string;
  index: number;
  /** criar uma pasta nova neste espaço */
  newFolder?: boolean;
  onCommit: (library: Library, media: Media[]) => Promise<void>;
  onClose: () => void;
};

type Added = { blob: Blob; url: string };

/** Mockup 20: imagem, nome, como falar, voz e cor, com a prévia ao lado. */
export function FigureEditor({ boardId, index, newFolder, onCommit, onClose }: Props) {
  const { library, media, settings } = useChild();
  const { voice } = useVoice(settings.voiceURI);
  const id = library.boards[boardId].cells.flat()[index];
  const original = id ? library.buttons[id] : undefined;
  const [draft, setDraft] = useState<BoardButton>(
    () =>
      original ??
      (newFolder
        ? {
            id: `custom-${crypto.randomUUID()}`,
            label: '',
            symbol: 'comidas',
            wordClass: 'folder',
          }
        : {
            id: `custom-${crypto.randomUUID()}`,
            label: '',
            symbol: 'curio',
            wordClass: 'noun',
          }),
  );
  const [photo, setPhoto] = useState<Added>();
  const [voiceFile, setVoiceFile] = useState<Added>();
  const [cropping, setCropping] = useState<File>();
  const [drawing, setDrawing] = useState(false);
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const recorder = useRef<Recording>(undefined);
  const limit = useRef<number>(undefined);
  const set = (changes: Partial<BoardButton>) => setDraft((d) => ({ ...d, ...changes }));

  useEffect(
    () => () => {
      window.clearTimeout(limit.current);
      recorder.current?.cancel();
    },
    [],
  );

  const image = photo?.url ?? (draft.image ? media[draft.image]?.url : undefined);
  const audio = voiceFile?.url ?? (draft.audio ? media[draft.audio]?.url : undefined);
  const drawingUrl = `${import.meta.env.BASE_URL}symbols/${draft.symbol}.svg`;
  const spoken = draft.speech || draft.label;

  async function stop() {
    window.clearTimeout(limit.current);
    const current = recorder.current;
    recorder.current = undefined;
    setRecording(false);
    if (!current) return;
    const blob = await current.stop();
    setVoiceFile({ blob, url: URL.createObjectURL(blob) });
    set({ audio: `audio-${crypto.randomUUID()}` });
  }

  async function record() {
    setError('');
    try {
      recorder.current = await startRecording();
      setRecording(true);
      limit.current = window.setTimeout(() => void stop(), MAX_RECORDING_MS);
    } catch {
      setError('Não foi possível usar o microfone. Permita o acesso no navegador e tente de novo.');
    }
  }

  async function commit(next: Library, added: Media[]) {
    setSaving(true);
    try {
      await onCommit(next, added);
      onClose();
    } catch {
      setError('Não foi possível salvar. Verifique o espaço livre no aparelho.');
      setSaving(false);
    }
  }

  function save() {
    const label = draft.label.trim();
    if (!label) return setError('Escreva o nome que aparece na figura.');
    const button: BoardButton = { ...draft, label, speech: draft.speech?.trim() || undefined };
    const added: Media[] = [];
    if (photo && button.image) added.push({ id: button.image, blob: photo.blob });
    if (voiceFile && button.audio) added.push({ id: button.audio, blob: voiceFile.blob });
    if (button.wordClass === 'folder') {
      const drawing = { symbol: button.symbol, image: button.image };
      const next = original
        ? setFolderDrawing(renameFolder(library, original.id, label), original.id, drawing)
        : createFolder(library, { boardId, index }, { id: button.id, label, ...drawing });
      if (next === library) return setError('Não foi possível criar a pasta aqui.');
      return void commit(next, added);
    }
    void commit(saveButton(library, button, boardId, index), added);
  }

  const chooseFile = (label: string, capture?: 'environment') => (
    <label className="button">
      {label}
      <input
        type="file"
        accept="image/*"
        capture={capture}
        className="visually-hidden"
        onChange={(e) => {
          setCropping(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </label>
  );

  const folder = draft.wordClass === 'folder';
  return (
    <div className="figure-editor">
      <div className="fields">
        <h1>
          {original
            ? `Editar ${folder ? 'a pasta ' : ''}“${original.label}”`
            : folder
              ? 'Nova pasta'
              : 'Nova figura'}
        </h1>
        <div className="field">
          <span>Imagem</span>
          <div className="row">
            {chooseFile('Tirar foto', 'environment')}
            {chooseFile('Galeria')}
            <button type="button" className="outline" onClick={() => setDrawing(true)}>
              Buscar desenho
            </button>
          </div>
        </div>
        <label className="field">
          Nome que aparece
          <input
            value={draft.label}
            maxLength={30}
            onChange={(e) => set({ label: e.target.value })}
          />
        </label>
        {!folder && (
          <>
            <label className="field">
              Como a voz deve falar
              <input
                value={draft.speech ?? ''}
                placeholder={draft.label || 'igual ao nome'}
                maxLength={120}
                onChange={(e) => set({ speech: e.target.value })}
              />
            </label>
            <div className="field">
              <span>Voz {audio ? '· usando a sua gravação' : '· voz do aparelho'}</span>
              <div className="row">
                <button
                  type="button"
                  className="outline"
                  disabled={!spoken}
                  onClick={() => say([{ text: spoken }], { voice, rate: settings.rate })}
                >
                  Ouvir voz do aparelho
                </button>
                <button
                  type="button"
                  className="outline record"
                  onClick={() => void (recording ? stop() : record())}
                >
                  {recording ? 'Parar gravação' : 'Gravar a minha voz'}
                </button>
                {audio && !recording && (
                  <>
                    <button
                      type="button"
                      className="outline"
                      onClick={() => say([{ text: spoken, audio }])}
                    >
                      Ouvir gravação
                    </button>
                    <button
                      type="button"
                      className="link"
                      onClick={() => {
                        setVoiceFile(undefined);
                        set({ audio: undefined });
                      }}
                    >
                      Apagar gravação
                    </button>
                  </>
                )}
              </div>
            </div>
          </>
        )}
        {!folder && (
          <div className="field">
            <span>Cor: {WORD_CLASSES.find((c) => c.id === draft.wordClass)?.name}</span>
            <div className="row swatches">
              {WORD_CLASSES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="cell"
                  data-class={c.id}
                  aria-label={c.name}
                  aria-pressed={draft.wordClass === c.id}
                  onClick={() => set({ wordClass: c.id })}
                />
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="side">
        <span className="muted">Como a criança vai ver</span>
        <div className="cell big-preview" data-class={draft.wordClass}>
          <img src={image ?? drawingUrl} alt="" />
          <span>{settings.uppercase ? draft.label.toLocaleUpperCase('pt-BR') : draft.label}</span>
        </div>
        <p role="alert" className="notice">
          {error}
        </p>
        <button type="button" className="primary" disabled={saving || recording} onClick={save}>
          Salvar
        </button>
        <button type="button" className="link" onClick={onClose}>
          Cancelar
        </button>
        {original && canRemove(library, original.id) && (
          <button
            type="button"
            className="link"
            onClick={() => void commit(removeButton(library, original.id), [])}
          >
            Tirar da prancha
          </button>
        )}
      </div>
      {cropping && (
        <PhotoCrop
          file={cropping}
          onCancel={() => setCropping(undefined)}
          onDone={(blob) => {
            setPhoto({ blob, url: URL.createObjectURL(blob) });
            set({ image: `image-${crypto.randomUUID()}` });
            setCropping(undefined);
          }}
        />
      )}
      {drawing && (
        <PicturePicker
          title="Buscar desenho"
          pictures={DRAWINGS}
          onClose={() => setDrawing(false)}
          onPick={(p) => {
            setPhoto(undefined);
            set({ symbol: p.symbol, image: undefined });
            setDrawing(false);
          }}
        />
      )}
    </div>
  );
}
