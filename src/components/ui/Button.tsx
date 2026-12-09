import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

type Variant = 'primary' | 'ghost' | 'subtle';
type Size = 'sm' | 'md';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-copper text-[color:var(--color-on-accent)] hover:bg-[color:var(--btn-primary-hover)] disabled:opacity-45',
  ghost:
    'border border-[color:var(--btn-ghost-border)] text-[color:var(--btn-ghost-fg)] hover:border-copper hover:text-[color:var(--btn-ghost-hover)]',
  subtle:
    'bg-[color:var(--btn-subtle-bg)] text-[color:var(--btn-subtle-fg)] hover:text-[color:var(--btn-ghost-hover)]',
};

const SIZES: Record<Size, string> = {
  sm: 'h-9 px-3 text-[12.5px]',
  md: 'h-11 px-5 text-[14px]',
};

export function Button({ variant = 'ghost', size = 'sm', className, type = 'button', ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-md font-mono uppercase tracking-wider transition-colors',
        'disabled:cursor-not-allowed disabled:opacity-50',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...rest}
    />
  );
}
