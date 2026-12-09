import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface CalloutProps {
  tone?: 'note' | 'warn';
  title?: string;
  children: ReactNode;
  className?: string;
}

const TONES = {
  note: 'border-cyan/40 bg-cyan/5',
  warn: 'border-copper/50 bg-copper/10',
} as const;

export function Callout({ tone = 'note', title, children, className }: CalloutProps) {
  return (
    <aside className={cn('rounded-md border-l-2 px-4 py-3 text-sm leading-relaxed', TONES[tone], className)}>
      {title ? <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.18em] text-paper-dim">{title}</p> : null}
      <div className="text-paper-dim">{children}</div>
    </aside>
  );
}
