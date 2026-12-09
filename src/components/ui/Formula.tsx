import { lazy, Suspense } from 'react';

const FormulaImpl = lazy(() => import('./FormulaImpl'));

export interface FormulaProps {
  /** KaTeX source, e.g. "c \\equiv m^{e} \\pmod{n}". */
  tex: string;
  block?: boolean;
  className?: string;
}

/**
 * KaTeX is heavy, so it loads in its own chunk the first time a chapter that
 * needs a formula is rendered.
 */
export function Formula({ tex, block = false, className }: FormulaProps) {
  return (
    <Suspense
      fallback={
        <code className={className} aria-label={tex}>
          {tex}
        </code>
      }
    >
      <FormulaImpl tex={tex} block={block} className={className} />
    </Suspense>
  );
}
