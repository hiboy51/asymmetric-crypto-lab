import type { L10n } from '../types';

/**
 * The canonical keys every chapter trace exposes. A step fills only the values
 * that exist at that point; everything else stays as an em dash so the UI can
 * render a stable table without branching on the step.
 */
export const TRACE_STATE_KEYS = ['p', 'q', 'n', 'phi', 'e', 'd', 'm', 'c', 'h', 's'] as const;

export type TraceStateKey = (typeof TRACE_STATE_KEYS)[number];

/** Display-ready trace state: every value is a decimal string or `—`. */
export type TraceState = Record<string, string>;

const MISSING = '—';

/**
 * Build a trace state with all canonical keys present. Extra keys (the DH
 * parameters, the signature verification result) may be added through `values`
 * and are appended after the canonical ones.
 */
export function traceState(values: Record<string, bigint | string | undefined> = {}): TraceState {
  const state: TraceState = {};
  for (const key of TRACE_STATE_KEYS) state[key] = MISSING;
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined) continue;
    state[key] = typeof value === 'bigint' ? value.toString(10) : value;
  }
  return state;
}

/** Tiny helper so every bilingual string is written in one call. */
export function l10n(zh: string, en: string): L10n {
  return { zh, en };
}
