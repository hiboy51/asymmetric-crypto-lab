import type { KeyboardEvent } from 'react';
import { formatStep, useLocale } from '../../i18n';
import type { Playback } from '../../lib/playback';
import { cn } from '../../lib/cn';
import { Button } from './Button';

export interface StepControlsProps {
  playback: Playback;
  /** Short label of the current step, announced to screen readers. */
  announce?: string;
  /** Hide autoplay for demos whose steps require user actions. */
  showPlay?: boolean;
  className?: string;
}

/**
 * Shared transport for every demo: prev / play / next / reset, a progress bar
 * and a polite live region. Arrow keys, Home/End and Space work while focused.
 */
export function StepControls({ playback, announce, showPlay = true, className }: StepControlsProps) {
  const { t, locale } = useLocale();
  const { index, total, playing, atStart, atEnd, next, prev, toggle, reset } = playback;

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target instanceof HTMLInputElement) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      next();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      prev();
    } else if (event.key === ' ' && showPlay) {
      event.preventDefault();
      toggle();
    } else if (event.key === 'Home') {
      event.preventDefault();
      reset();
    } else if (event.key === 'End') {
      event.preventDefault();
      playback.go(total - 1);
    }
  };

  return (
    <div className={cn('space-y-3', className)}>
      <div
        className="flex flex-wrap items-center gap-2"
        onKeyDown={onKeyDown}
        role="group"
        aria-label={t('demo')}
      >
        <Button onClick={prev} disabled={atStart} aria-label={t('prev')}>
          ←
        </Button>
        {showPlay ? (
          <Button
            variant="primary"
            onClick={toggle}
            aria-pressed={playing}
            aria-label={playing ? t('pause') : t('play')}
          >
            {playing ? '❚❚' : '▶'}
          </Button>
        ) : null}
        <Button onClick={next} disabled={atEnd} aria-label={t('next')}>
          →
        </Button>
        {!atStart && (
          <Button variant="subtle" onClick={reset} aria-label={t('reset')}>
            ⟲
          </Button>
        )}
        <p className="ml-auto font-mono text-[12.5px] text-paper-dim tabular-nums" aria-live="polite" aria-atomic="true">
          {formatStep(locale, index, total)}
          {announce ? <span className="text-paper"> · {announce}</span> : null}
        </p>
      </div>
      <div
        role="progressbar"
        aria-label={t('demo')}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={index + 1}
        aria-valuetext={formatStep(locale, index, total)}
        className="h-1 overflow-hidden rounded-full bg-white/10"
      >
        <div
          className="h-full bg-copper transition-[width] duration-300 motion-reduce:transition-none"
          style={{ width: `${((index + 1) / total) * 100}%` }}
        />
      </div>
    </div>
  );
}
