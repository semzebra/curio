import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react';

/**
 * Toque de criança: ativa ao soltar o dedo dentro do botão (mesmo que ele deslize um pouco)
 * ou, com `holdMs`, depois de segurar. Dedos extras e a palma da mão são ignorados.
 */
export function usePress(onPress: () => void, holdMs: number) {
  const [pressing, setPressing] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const active = useRef(false);

  const stop = () => {
    window.clearTimeout(timer.current);
    active.current = false;
    setPressing(false);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const inside = (event: PointerEvent) => {
    const box = event.currentTarget.getBoundingClientRect();
    return (
      event.clientX >= box.left &&
      event.clientX <= box.right &&
      event.clientY >= box.top &&
      event.clientY <= box.bottom
    );
  };

  return {
    pressing,
    handlers: {
      onPointerDown(event: PointerEvent) {
        if (!event.isPrimary || event.button !== 0) return;
        active.current = true;
        setPressing(true);
        if (holdMs > 0) {
          timer.current = window.setTimeout(() => {
            stop();
            onPress();
          }, holdMs);
        }
      },
      onPointerMove(event: PointerEvent) {
        if (active.current && holdMs > 0 && !inside(event)) stop();
      },
      onPointerUp(event: PointerEvent) {
        if (!event.isPrimary || !active.current) return;
        const completes = holdMs === 0 && inside(event);
        stop();
        if (completes) onPress();
      },
      onPointerCancel: stop,
      // teclado e acionadores chegam como clique sem ponteiro
      onClick(event: MouseEvent) {
        if (event.detail === 0) onPress();
      },
      onContextMenu(event: MouseEvent) {
        event.preventDefault();
      },
    },
  };
}
