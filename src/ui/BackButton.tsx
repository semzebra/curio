import { symbolUrl } from '../app/symbols';
import { usePress } from '../input/usePress';
import { useChild } from './context';

export function BackButton({
  label = 'Voltar para a prancha',
  onBack,
}: {
  label?: string;
  onBack: () => void;
}) {
  const { settings } = useChild();
  const { handlers } = usePress(onBack, settings.holdMs);
  return (
    <button type="button" className="back" aria-label={label} {...handlers}>
      <img src={symbolUrl('casa')} alt="" draggable={false} />
    </button>
  );
}
