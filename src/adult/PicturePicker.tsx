import { useState } from 'react';
import type { Picture } from '../data/pictures';
import { useChild } from '../ui/context';

type Props = {
  title: string;
  pictures: Picture[];
  onPick: (picture: Picture) => void;
  onClose: () => void;
};

/** Janela para escolher um desenho ou figura. */
export function PicturePicker({ title, pictures, onPick, onClose }: Props) {
  const { src } = useChild();
  const [search, setSearch] = useState('');
  const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const found = pictures.filter((p) => plain(p.label).includes(plain(search)));
  return (
    <div className="dialog" role="dialog" aria-modal="true" aria-label={title}>
      <div>
        <header>
          <h2>{title}</h2>
          <button type="button" className="outline" onClick={onClose}>
            Fechar
          </button>
        </header>
        <input
          type="search"
          aria-label="Buscar pelo nome"
          placeholder="Buscar pelo nome"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="choices-grid">
          {found.map((p) => (
            <button key={p.id} type="button" onClick={() => onPick(p)}>
              <img src={src(p)} alt="" />
              <span>{p.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
