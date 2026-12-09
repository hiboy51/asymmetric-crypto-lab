export type Locale = 'zh' | 'en';

/**
 * Bilingual string. Chapter copy, trace labels and UI messages all share this
 * shape so a missing translation is a type error rather than a runtime blank.
 */
export type L10n<T = string> = Record<Locale, T>;

export const LOCALES: readonly Locale[] = ['zh', 'en'] as const;

export function isLocale(value: unknown): value is Locale {
  return value === 'zh' || value === 'en';
}

export function pick<T>(value: L10n<T>, locale: Locale): T {
  return value[locale];
}

/**
 * One step of a step-by-step demo. `state` holds display-ready strings (never
 * bigint) so it can be serialised into the URL, tests and aria-live text.
 */
export interface TraceStep {
  id: string;
  label: L10n;
  detail?: L10n;
  state: Record<string, string>;
  highlight?: string[];
}
