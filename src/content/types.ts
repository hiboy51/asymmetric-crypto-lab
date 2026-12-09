import type { L10n } from '../lib/types';

export type ChapterId = 'ch00' | 'ch01' | 'ch02' | 'ch03' | 'ch04' | 'ch05' | 'ch06';

export interface Callout {
  tone: 'note' | 'warn';
  title?: L10n;
  text: L10n;
}

export interface Section {
  heading: L10n;
  /** Paragraphs, in reading order. */
  body: L10n<string[]>;
  callout?: Callout;
  /** Optional inline formula rendered with KaTeX, e.g. "c = m^{e} \\bmod n". */
  formula?: L10n;
}

export interface ChapterCopy {
  id: ChapterId;
  /** Two-digit label shown in the progress rail, e.g. "03". */
  number: string;
  kicker: L10n;
  title: L10n;
  lede: L10n;
  sections: Section[];
  /** One-line takeaway under the demo. */
  takeaway: L10n;
  /** Common misconception this chapter corrects. */
  misconception: L10n;
  /** Short hint shown above the interactive demo. */
  demoHint: L10n;
}

export interface GlossaryEntry {
  id: string;
  term: L10n;
  /** Chinese/English alias shown in parentheses, e.g. "公开密钥". */
  alias?: L10n;
  definition: L10n;
}

export interface QuizOption {
  id: string;
  label: L10n;
}

export interface QuizQuestion {
  id: string;
  prompt: L10n;
  options: QuizOption[];
  answerId: string;
  explain: L10n;
}

export interface SourceRef {
  id: string;
  title: L10n;
  url: string;
  /** Why this source matters for the chapter. */
  note: L10n;
}
