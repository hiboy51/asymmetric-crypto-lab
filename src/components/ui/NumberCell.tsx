import { groupDigits } from '../../lib/format';
import { cn } from '../../lib/cn';

export interface NumberCellProps {
  label: string;
  value: string;
  tone?: 'default' | 'accent' | 'muted';
  highlight?: boolean;
  className?: string;
}

const TONES = {
  default: 'text-paper',
  accent: 'text-copper-soft',
  muted: 'text-paper-dim',
} as const;

export function NumberCell({ label, value, tone = 'default', highlight = false, className }: NumberCellProps) {
  return (
    <div
      className={cn(
        'rounded-md border px-3 py-2 transition-colors duration-200 motion-reduce:transition-none',
        highlight ? 'border-copper/70 bg-copper/10' : 'border-white/10 bg-ink-900/60',
        className,
      )}
    >
      <div className="font-mono text-[12px] uppercase tracking-[0.18em] text-paper-dim">{label}</div>
      <div className={cn('mt-1 font-mono text-[16px] break-all tabular-nums', TONES[tone])}>{groupDigits(value)}</div>
    </div>
  );
}
