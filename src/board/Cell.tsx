import type { BoardButton } from '../data/vocabulary';
import { usePress } from '../input/usePress';

type Props = {
  button: BoardButton;
  image: string;
  uppercase: boolean;
  holdMs: number;
  selected: boolean;
  onPress: (button: BoardButton) => void;
};

export function Cell({ button, image, uppercase, holdMs, selected, onPress }: Props) {
  const { pressing, handlers } = usePress(() => onPress(button), holdMs);
  const label = uppercase ? button.label.toLocaleUpperCase('pt-BR') : button.label;
  return (
    <button
      type="button"
      className="cell"
      data-class={button.wordClass}
      data-pressing={pressing}
      data-selected={selected}
      aria-label={button.label}
      style={{ '--hold': `${holdMs}ms` } as React.CSSProperties}
      {...handlers}
    >
      <img src={image} alt="" draggable={false} />
      <span>{label}</span>
    </button>
  );
}
