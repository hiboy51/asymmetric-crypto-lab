import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export interface PlaybackOptions {
  /** Milliseconds each step stays on screen while playing. */
  intervalMs?: number;
  initialIndex?: number;
  autoplay?: boolean;
}

export interface Playback {
  index: number;
  total: number;
  playing: boolean;
  atStart: boolean;
  atEnd: boolean;
  go: (index: number) => void;
  next: () => void;
  prev: () => void;
  toggle: () => void;
  reset: () => void;
}

/**
 * Drives every step-by-step demo. Kept framework-light on purpose: demos pass a
 * total and render their own visuals from the current index.
 */
export function usePlayback(total: number, options: PlaybackOptions = {}): Playback {
  const { intervalMs = 2600, initialIndex = 0, autoplay = false } = options;
  const clamp = useCallback(
    (value: number) => Math.min(Math.max(value, 0), Math.max(total - 1, 0)),
    [total],
  );
  const [index, setIndex] = useState(() => clamp(initialIndex));
  const [playing, setPlaying] = useState(autoplay);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // A shorter trace (after the user changes parameters) must not leave the
  // cursor past the end.
  useEffect(() => {
    setIndex((current) => Math.min(current, Math.max(total - 1, 0)));
  }, [total]);

  const clearTimer = useCallback(() => {
    if (timer.current !== null) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);

  useEffect(() => {
    if (!playing) {
      clearTimer();
      return;
    }
    if (index >= total - 1) {
      setPlaying(false);
      return;
    }
    timer.current = setTimeout(() => {
      setIndex((current) => Math.min(current + 1, total - 1));
    }, intervalMs);
    return clearTimer;
  }, [playing, index, total, intervalMs, clearTimer]);

  const go = useCallback((next: number) => setIndex(clamp(next)), [clamp]);
  const next = useCallback(() => setIndex((current) => clamp(current + 1)), [clamp]);
  const prev = useCallback(() => setIndex((current) => clamp(current - 1)), [clamp]);
  const reset = useCallback(() => {
    setPlaying(false);
    setIndex(0);
  }, []);
  const toggle = useCallback(() => {
    setPlaying((current) => {
      if (current) return false;
      // Pressing play at the end restarts from the beginning.
      setIndex((i) => (i >= total - 1 ? 0 : i));
      return true;
    });
  }, [total]);

  return useMemo(
    () => ({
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
    }),
    [index, total, playing, go, next, prev, toggle, reset],
  );
}
