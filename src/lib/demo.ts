import { useCallback, useEffect, useRef, useState } from 'react';
import { useChapterStep } from './hashRoute';
import type { Playback } from './playback';

/**
 * Playback whose index *is* the URL step, so every demo gets deep links for
 * free. Autoplay advances the same state, and the hash is replaced (not pushed)
 * to keep the back button sane.
 */
export function useDemoPlayback(chapterId: string, total: number, intervalMs = 2800): Playback {
  const [index, setIndex] = useChapterStep(chapterId, total);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (index >= total - 1) setPlaying(false);
  }, [index, total]);

  useEffect(() => {
    if (!playing || index >= total - 1) return;
    timer.current = setTimeout(() => setIndex(index + 1), intervalMs);
    return () => {
      if (timer.current !== null) {
        clearTimeout(timer.current);
        timer.current = null;
      }
    };
  }, [playing, index, total, intervalMs, setIndex]);

  const go = useCallback((next: number) => setIndex(next), [setIndex]);
  const next = useCallback(() => setIndex(index + 1), [index, setIndex]);
  const prev = useCallback(() => setIndex(index - 1), [index, setIndex]);
  const reset = useCallback(() => {
    setPlaying(false);
    setIndex(0);
  }, [setIndex]);
  const toggle = useCallback(() => {
    setPlaying((current) => {
      if (current) return false;
      if (index >= total - 1) setIndex(0);
      return true;
    });
  }, [index, total, setIndex]);

  return {
    index,
    total,
    playing,
    atStart: index === 0,
    atEnd: index >= total - 1,
    go,
    next,
    prev,
    toggle,
    reset,
  };
}
