import { useEffect } from 'react';
import { symbolUrl } from '../app/symbols';
import { BackButton } from '../ui/BackButton';
import { useChild } from '../ui/context';
import type { Sentence } from './BoardScreen';

/** Mockup 4: a frase grande, para mostrar a outra pessoa. */
export function FullSentence({ sentence, onBack }: { sentence: Sentence; onBack: () => void }) {
  const { library, src, text, speakPictures } = useChild();
  const words = sentence.flatMap((id) => library.buttons[id] ?? []);
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => speakPictures(words), []);

  return (
    <main className="child white full-sentence">
      <div className="child-head">
        <BackButton onBack={onBack} />
      </div>
      <div className="child-body">
        <div className="line cards">
          {words.map((word, index) => (
            <div key={index} className="card cell" data-class={word.wordClass}>
              <img src={src(word)} alt="" />
              <span>{text(word.label)}</span>
            </div>
          ))}
        </div>
        <button type="button" className="big solid again" onClick={() => speakPictures(words)}>
          <img src={symbolUrl('curio-cantando')} alt="" />
          {text('ouvir de novo')}
        </button>
      </div>
    </main>
  );
}
