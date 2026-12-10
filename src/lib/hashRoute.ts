import { useCallback, useEffect, useState } from 'react';

export interface RouteState {
  chapterId: string | null;
  /** Optional demo slot, e.g. "sign" in `#/ch04/sign/2`. */
  slot: string | null;
  step: number;
  /** True when the URL explicitly names a step (`#/ch04/3` or `#/ch04/sign/3`). */
  hasStep: boolean;
}

const EMPTY: RouteState = { chapterId: null, slot: null, step: 0, hasStep: false };

/**
 * Hash formats:
 *   #/ch04            → chapter, no explicit step (scroll to chapter header)
 *   #/ch04/3          → chapter, demo step 3 (0-based), scroll to the demo band
 *   #/ch04/sign/2     → same, but targets the "sign" demo slot
 */
export function parseHash(hash: string): RouteState {
  const raw = hash.replace(/^#\/?/, '').trim();
  if (!raw) return EMPTY;
  const [chapterId, ...rest] = raw.split('/');
  if (!chapterId) return EMPTY;

  let slot: string | null = null;
  let stepRaw = '0';
  let hasStep = false;

  if (rest.length === 1) {
    if (/^\d+$/.test(rest[0] ?? '')) {
      stepRaw = rest[0] ?? '0';
      hasStep = true;
    } else {
      slot = rest[0] ?? null;
    }
  } else if (rest.length >= 2) {
    slot = rest[0] ?? null;
    stepRaw = rest[1] ?? '0';
    hasStep = true;
  }

  const parsed = Number.parseInt(stepRaw, 10);
  return {
    chapterId,
    slot,
    step: Number.isFinite(parsed) && parsed > 0 ? parsed : 0,
    hasStep,
  };
}

export function buildHash(chapterId: string, step: number, slot?: string | null): string {
  const safeStep = Math.max(step, 0);
  return slot ? `#/${chapterId}/${slot}/${safeStep}` : `#/${chapterId}/${safeStep}`;
}

/**
 * Keeps a chapter's demo step in sync with the URL so a reload or a shared link
 * restores the exact step. Uses replaceState to avoid flooding history.
 */
export function useChapterStep(
  chapterId: string,
  total: number,
  fallback = 0,
): [number, (step: number) => void] {
  const read = useCallback((): number | null => {
    if (typeof window === 'undefined') return fallback;
    if (!window.location.hash.startsWith('#/')) return null;
    const route = parseHash(window.location.hash);
    if (route.chapterId !== chapterId) return fallback;
    return Math.min(route.step, Math.max(total - 1, 0));
  }, [chapterId, total, fallback]);

  const [step, setStep] = useState(() => read() ?? fallback);

  useEffect(() => {
    const onHashChange = () => {
      const next = read();
      if (next !== null) setStep(next);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [read]);

  useEffect(() => {
    setStep((current) => Math.min(current, Math.max(total - 1, 0)));
  }, [total]);

  const update = useCallback(
    (next: number) => {
      const clamped = Math.min(Math.max(next, 0), Math.max(total - 1, 0));
      setStep(clamped);
      const current = parseHash(window.location.hash);
      const url = `${window.location.pathname}${window.location.search}${buildHash(
        chapterId,
        clamped,
        current.chapterId === chapterId ? current.slot : null,
      )}`;
      window.history.replaceState(null, '', url);
    },
    [chapterId, total],
  );

  return [step, update];
}

/** Reactive route state for the chapter rail. */
export function useRouteState(): RouteState {
  const [route, setRoute] = useState<RouteState>(() =>
    typeof window === 'undefined' ? EMPTY : parseHash(window.location.hash),
  );

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return route;
}

/** Demo slot requested by the URL (e.g. "sign"), scoped to one chapter. */
export function useDemoSlot(chapterId: string): string | null {
  const route = useRouteState();
  return route.chapterId === chapterId ? route.slot : null;
}
