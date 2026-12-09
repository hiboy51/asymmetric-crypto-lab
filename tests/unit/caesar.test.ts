import { describe, expect, it } from 'vitest';
import {
  CAESAR_KEY_COUNT,
  CAESAR_KEYS,
  caesarDecrypt,
  caesarShift,
  countLetters,
} from '../../src/lib/caesar';

describe('caesarShift', () => {
  it('shifts lowercase letters by three', () => {
    expect(caesarShift('meet', 3)).toBe('phhw');
  });

  it('wraps past z and Z', () => {
    expect(caesarShift('xyz', 3)).toBe('abc');
    expect(caesarShift('XYZ', 3)).toBe('ABC');
  });

  it('preserves case and leaves non-letters untouched', () => {
    expect(caesarShift('Meet me, 3pm!', 3)).toBe('Phhw ph, 3sp!');
  });

  it('leaves Chinese untouched', () => {
    expect(caesarShift('老地方 3pm', 5)).toBe('老地方 3ur');
  });

  it('treats shift 0 and 26 as the identity', () => {
    expect(caesarShift('abc', 0)).toBe('abc');
    expect(caesarShift('abc', 26)).toBe('abc');
  });

  it('normalises negative shifts', () => {
    expect(caesarShift('abc', -1)).toBe(caesarShift('abc', 25));
  });
});

describe('caesarDecrypt', () => {
  it('inverts the shift for every key', () => {
    const message = 'the old place at 3pm';
    for (const key of CAESAR_KEYS) {
      expect(caesarDecrypt(caesarShift(message, key), key)).toBe(message);
    }
  });
});

describe('key space', () => {
  it('has exactly 25 meaningful keys out of 26 residues', () => {
    expect(CAESAR_KEY_COUNT).toBe(25);
    expect(CAESAR_KEYS).toEqual(Array.from({ length: 25 }, (_, index) => index + 1));
  });

  it('produces 25 distinct ciphertexts for a representative message', () => {
    const message = 'the quick brown fox jumps over the lazy dog';
    const outputs = new Set(CAESAR_KEYS.map((key) => caesarShift(message, key)));
    expect(outputs.size).toBe(25);
  });
});

describe('countLetters', () => {
  it('counts only Latin letters', () => {
    expect(countLetters('Meet me, 3pm!')).toBe(8);
    expect(countLetters('中文')).toBe(0);
  });
});
