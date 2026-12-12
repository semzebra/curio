import { useEffect, useRef, useState } from 'react';
import { Slider } from '../ui/Slider';

const SIZE = 512;

type Props = { file: File; onDone: (photo: Blob) => void; onCancel: () => void };

/** Recorte quadrado: arrastar para posicionar, controle para aproximar. */
export function PhotoCrop({ file, onDone, onCancel }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [image, setImage] = useState<ImageBitmap>();
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [center, setCenter] = useState({ x: 0.5, y: 0.5 });
  const drag = useRef<{ x: number; y: number }>(undefined);

  useEffect(() => {
    createImageBitmap(file).then(setImage, () => setFailed(true));
  }, [file]);

  // lado do quadrado recortado, em pixels da foto
  const side = image ? Math.min(image.width, image.height) / zoom : 0;
  const clamp = (v: number, total: number) =>
    Math.min(1 - side / 2 / total, Math.max(side / 2 / total, v));

  useEffect(() => {
    const context = canvas.current?.getContext('2d');
    if (!context || !image) return;
    const x = clamp(center.x, image.width) * image.width - side / 2;
    const y = clamp(center.y, image.height) * image.height - side / 2;
    context.fillStyle = '#fff';
    context.fillRect(0, 0, SIZE, SIZE);
    context.drawImage(image, x, y, side, side, 0, 0, SIZE, SIZE);
  });

  return (
    <div className="dialog" role="dialog" aria-modal="true" aria-label="Recortar foto">
      <div className="crop">
        <h2>Recortar foto</h2>
        {failed && <p role="alert">Não foi possível abrir essa imagem. Tente outra.</p>}
        <canvas
          ref={canvas}
          width={SIZE}
          height={SIZE}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerUp={() => (drag.current = undefined)}
          onPointerMove={(e) => {
            if (!drag.current || !image) return;
            const scale = side / e.currentTarget.getBoundingClientRect().width;
            const dx = (e.clientX - drag.current.x) * scale;
            const dy = (e.clientY - drag.current.y) * scale;
            drag.current = { x: e.clientX, y: e.clientY };
            setCenter((c) => ({
              x: clamp(c.x - dx / image.width, image.width),
              y: clamp(c.y - dy / image.height, image.height),
            }));
          }}
        />
        <label>
          Aproximar
          <Slider
            min={1}
            max={4}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
          />
        </label>
        <div className="row">
          <button
            type="button"
            className="primary"
            disabled={!image}
            onClick={() => canvas.current!.toBlob((b) => b && onDone(b), 'image/jpeg', 0.86)}
          >
            Usar foto
          </button>
          <button type="button" className="outline" onClick={onCancel}>
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
