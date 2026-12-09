import { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { cn } from '../../lib/cn';

export interface FormulaImplProps {
  tex: string;
  block?: boolean;
  className?: string;
}

export default function FormulaImpl({ tex, block = false, className }: FormulaImplProps) {
  const html = useMemo(
    () =>
      katex.renderToString(tex, {
        displayMode: block,
        throwOnError: false,
        strict: 'warn',
        output: 'htmlAndMathml',
      }),
    [tex, block],
  );

  return (
    <span
      // Block formulas can overflow on narrow screens; make the scroll box
      // keyboard reachable (axe: scrollable-region-focusable).
      tabIndex={block ? 0 : undefined}
      role={block ? 'group' : undefined}
      className={cn(
        block ? 'block overflow-x-auto py-2 text-center focus-visible:outline-2 focus-visible:outline-cyan' : 'inline-block',
        className,
      )}
      // KaTeX emits trusted markup plus MathML for assistive tech; `tex` comes
      // from our own content files, never from user input.
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
