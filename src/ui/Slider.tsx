import type { InputHTMLAttributes } from 'react';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'min' | 'max'> & {
  value: number;
  min: number;
  max: number;
};

/** Barra deslizante com a parte já percorrida pintada. */
export function Slider({ value, min, max, ...rest }: Props) {
  const fill = `${((value - min) / (max - min)) * 100}%`;
  return (
    <input
      {...rest}
      type="range"
      value={value}
      min={min}
      max={max}
      style={{ '--fill': fill } as React.CSSProperties}
    />
  );
}
