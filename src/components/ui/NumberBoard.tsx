import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface NumberItem {
  key: string;
  label: string;
  value: string;
  highlight?: boolean;
}

export interface NumberBoardProps {
  items: NumberItem[];
  columns?: 2 | 3 | 4;
  className?: string;
}

/** Grid of labelled big integers used by the DH / RSA demos. */
export function NumberBoard({ items, columns = 3, className }: NumberBoardProps) {
  return (
    <dl
      className={cn(
        'grid gap-2',
        columns === 2 && 'sm:grid-cols-2',
        columns === 3 && 'grid-cols-2 sm:grid-cols-3',
        columns === 4 && 'grid-cols-2 sm:grid-cols-4',
        className,
      )}
    >
      {items.map((item) => (
        <div
          key={item.key}
          className={cn(
            'rounded-md border px-3 py-2 transition-colors duration-200 motion-reduce:transition-none',
            item.highlight ? 'border-copper/70 bg-copper/10' : 'border-white/10 bg-ink-900/60',
          )}
        >
          <dt className="font-mono text-[12px] tracking-[0.18em] text-paper-dim uppercase">{item.label}</dt>
          <dd className="mt-1 font-mono text-[16px] break-all tabular-nums">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export interface CompareColumnProps {
  title: string;
  role?: string;
  tone?: 'neutral' | 'accent' | 'danger';
  children: ReactNode;
}

const COLUMN_TONES = {
  neutral: 'border-white/10',
  accent: 'border-cyan/40',
  danger: 'border-copper/50',
} as const;

/** Side-by-side lane (Alice / Bob / Eve) for the DH and TLS demos. */
export function CompareColumn({ title, role, tone = 'neutral', children }: CompareColumnProps) {
  return (
    <div className={cn('rounded-lg border bg-ink-900/40 p-4', COLUMN_TONES[tone])}>
      <p className="font-mono text-[12.5px] tracking-[0.16em] text-paper uppercase">{title}</p>
      {role ? <p className="mt-1 font-mono text-[12px] text-paper-dim">{role}</p> : null}
      <div className="mt-3 space-y-2">{children}</div>
    </div>
  );
}

export interface BitStripProps {
  bits: string;
  activeIndex?: number;
  label: string;
}

/** Shows the binary exponent of the square-and-multiply walk. */
export function BitStrip({ bits, activeIndex, label }: BitStripProps) {
  return (
    <div>
      <p className="font-mono text-[12px] tracking-[0.18em] text-paper-dim uppercase">{label}</p>
      <ol className="mt-2 flex flex-wrap gap-1" aria-label={label}>
        {bits.split('').map((bit, index) => {
          const active = index === activeIndex;
          const passed = activeIndex !== undefined && index < activeIndex;
          return (
            <li
              key={`${index}-${bit}`}
              aria-current={active ? 'step' : undefined}
              className={cn(
                'grid h-8 w-7 place-items-center rounded font-mono text-sm tabular-nums transition-colors motion-reduce:transition-none',
                active
                  ? 'bg-copper text-ink-950'
                  : passed
                    ? 'bg-white/10 text-paper-dim'
                    : 'border border-white/10 text-paper-dim',
              )}
            >
              {bit}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
