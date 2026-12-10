import type { L10n } from '../lib/types';

export type ChapterId = 'ch00' | 'ch01' | 'ch02' | 'ch03' | 'ch04' | 'ch05' | 'ch06';

export interface Callout {
  tone: 'note' | 'warn';
  title?: L10n;
  text: L10n;
}

export interface AsideCard {
  label: L10n;
  text: L10n;
}

export interface TableRow {
  cells: L10n[];
  /** 0–256 log2 scale, used to draw the key-space bar. */
  bar?: number;
  accent?: boolean;
}

export interface DataTable {
  caption: L10n;
  columns: L10n[];
  rows: TableRow[];
  note?: L10n;
}

export interface Section {
  heading: L10n;
  /** Paragraphs before an optional full-width table, in reading order. */
  body: L10n<string[]>;
  /** Paragraphs that continue after the table. */
  bodyAfter?: L10n<string[]>;
  callout?: Callout;
  /** Margin note rendered in the right column on desktop, stacked on mobile. */
  aside?: AsideCard;
  /** Optional inline formula rendered with KaTeX, e.g. "c = m^{e} \\bmod n". */
  formula?: L10n;
  table?: DataTable;
  /** Inline link that jumps to a specific demo step (e.g. "step 4: tapped"). */
  demoStep?: { step: number; label: L10n; slot?: string };
  /** Inline link that scrolls to the demo band without changing the step. */
  demoJump?: L10n;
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
  /**
   * Zero-based section index after which the demo band is rendered. Defaults to
   * the last section; chapters whose demo explains an early idea move it up.
   */
  demoAfterSection?: number;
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
