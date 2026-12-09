import * as Slider from '@radix-ui/react-slider';
import { cn } from '../../lib/cn';

export interface RangeControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  /** Renders the current value; defaults to the raw number. */
  formatValue?: (value: number) => string;
  hint?: string;
  className?: string;
}

/** Radix slider wrapper: keyboard, touch and screen-reader semantics included. */
export function RangeControl({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  formatValue = String,
  hint,
  className,
}: RangeControlProps) {
  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label className="font-mono text-[12.5px] uppercase tracking-[0.14em] text-paper-dim">{label}</label>
        <output className="font-mono text-[15px] text-copper-soft tabular-nums">{formatValue(value)}</output>
      </div>
      <Slider.Root
        className="relative flex h-6 touch-none items-center select-none"
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={([next]) => onChange(next ?? min)}
        aria-label={label}
      >
        <Slider.Track className="relative h-1 grow rounded-full bg-white/10">
          <Slider.Range className="absolute h-full rounded-full bg-copper" />
        </Slider.Track>
        <Slider.Thumb
          aria-label={label}
          className="block h-4 w-4 rounded-full border-2 border-ink-950 bg-paper shadow focus-visible:outline-2 focus-visible:outline-cyan"
        />
      </Slider.Root>
      {hint ? <p className="text-xs text-paper-dim">{hint}</p> : null}
    </div>
  );
}
