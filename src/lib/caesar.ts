const A_UPPER = 65;
const Z_UPPER = 90;
const A_LOWER = 97;
const Z_LOWER = 122;
const ALPHABET = 26;

/**
 * Number of distinct Caesar keys: the 26 shifts minus the identity.
 * Shift 0 and shift 26 leave the text untouched, so only 1…25 are real keys.
 */
export const CAESAR_KEY_COUNT = ALPHABET - 1;

export const CAESAR_KEYS: readonly number[] = Array.from(
  { length: CAESAR_KEY_COUNT },
  (_, index) => index + 1,
);

/**
 * Classic Caesar shift over Latin letters only. Case is preserved, and every
 * non-letter (spaces, digits, punctuation, CJK) passes through untouched so the
 * toy stays perfectly reversible and honest about what it does.
 */
export function caesarShift(text: string, shift: number): string {
  const normalized = ((shift % ALPHABET) + ALPHABET) % ALPHABET;

  return Array.from(text)
    .map((char) => {
      const code = char.codePointAt(0) ?? -1;
      if (code >= A_UPPER && code <= Z_UPPER) {
        return String.fromCharCode(((code - A_UPPER + normalized) % ALPHABET) + A_UPPER);
      }
      if (code >= A_LOWER && code <= Z_LOWER) {
        return String.fromCharCode(((code - A_LOWER + normalized) % ALPHABET) + A_LOWER);
      }
      return char;
    })
    .join('');
}

/** The inverse of `caesarShift`; only letters are affected. */
export function caesarDecrypt(text: string, shift: number): string {
  return caesarShift(text, ALPHABET - (((shift % ALPHABET) + ALPHABET) % ALPHABET));
}

/** Counts the characters a Caesar shift can actually move. */
export function countLetters(text: string): number {
  let count = 0;
  for (const char of text) {
    const code = char.codePointAt(0) ?? -1;
    if ((code >= A_UPPER && code <= Z_UPPER) || (code >= A_LOWER && code <= Z_LOWER)) count += 1;
  }
  return count;
}
