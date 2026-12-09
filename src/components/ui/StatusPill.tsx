import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export type StatusTone = 'ok' | 'bad' | 'idle';

const TONES: Record<StatusTone, string> = {
  ok: 'border-emerald-400/50 bg-emerald-400/10 text-emerald-200',
  bad: 'border-copper/60 bg-copper/10 text-copper-soft',
  idle: 'border-white/15 bg-white/5 text-paper-dim',
};

export function StatusPill({ tone = 'idle', children }: { tone?: StatusTone; children: ReactNode }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[12.5px] tracking-wide',
        TONES[tone],
      )}
      role="status"
    >
      {children}
    </span>
  );
}
