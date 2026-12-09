import { useCallback, useEffect, useState } from 'react';

export interface RouteState {
  chapterId: string | null;
  step: number;
}

/** Hash format: `#/ch04/3`. Empty or malformed hashes resolve to step 0. */
export function parseHash(hash: string): RouteState {
  const raw = hash.replace(/^#\/?/, '').trim();
  if (!raw) return { chapterId: null, step: 0 };
  const [chapterId, stepRaw] = raw.split('/');
  const parsed = Number.parseInt(stepRaw ?? '0', 10);
  return {
    chapterId: chapterId || null,
    step: Number.isFinite(parsed) && parsed > 0 ? parsed : 0,
  };
}

export function buildHash(chapterId: string, step: number): string {
  return `#/${chapterId}/${Math.max(step, 0)}`;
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
  const read = useCallback(() => {
    if (typeof window === 'undefined') return fallback;
    const route = parseHash(window.location.hash);
    if (route.chapterId !== chapterId) return fallback;
    return Math.min(route.step, Math.max(total - 1, 0));
  }, [chapterId, total, fallback]);

  const [step, setStep] = useState(read);

  useEffect(() => {
    const onHashChange = () => setStep(read());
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
      const url = `${window.location.pathname}${window.location.search}${buildHash(chapterId, clamped)}`;
      window.history.replaceState(null, '', url);
    },
    [chapterId, total],
  );

  return [step, update];
}

/** Reactive route state for the chapter rail. */
export function useRouteState(): RouteState {
  const [route, setRoute] = useState<RouteState>(() =>
    typeof window === 'undefined' ? { chapterId: null, step: 0 } : parseHash(window.location.hash),
  );

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return route;
}
