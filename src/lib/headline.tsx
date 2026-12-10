import { Fragment } from 'react';
import type { ReactNode } from 'react';

/** Punctuation after which a Chinese headline may legitimately start a new line. */
const BREAK_AFTER = /[，。；：！？、,.!?;:」』）】》]/;

/**
 * Chinese headlines break between any two characters by default, which can split
 * a word ("公/开") in half. Combined with `word-break: keep-all` in CSS, the
 * explicit <wbr> after punctuation is the only break opportunity, so titles wrap
 * at commas and full stops instead of mid-word.
 */
export function headline(text: string): ReactNode {
  const chars = Array.from(text);
  return chars.map((char, index) => (
    <Fragment key={`${char}-${index}`}>
      {char}
      {BREAK_AFTER.test(char) && index < chars.length - 1 ? <wbr /> : null}
    </Fragment>
  ));
}
