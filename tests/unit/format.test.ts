import { describe, expect, it } from 'vitest';
import { formatDuration, groupDigits, truncateMiddle } from '../../src/lib/format';

describe('groupDigits', () => {
  it('groups thousands with thin spaces', () => {
    expect(groupDigits('1234567')).toBe('1\u2009234\u2009567');
  });

  it('leaves short values alone', () => {
    expect(groupDigits('42')).toBe('42');
  });

  it('passes through non-numeric placeholders', () => {
    expect(groupDigits('—')).toBe('—');
  });
});

describe('formatDuration', () => {
  it('keeps one decimal below 10 ms', () => {
    expect(formatDuration(3.24)).toBe('3.2 ms');
  });

  it('rounds larger durations', () => {
    expect(formatDuration(128.7)).toBe('129 ms');
  });
});

describe('truncateMiddle', () => {
  it('shortens long base64 while keeping both ends', () => {
    const value = 'A'.repeat(20) + 'B'.repeat(20);
    const result = truncateMiddle(value, 21);
    expect(result).toContain('…');
    expect(result.length).toBe(21);
  });

  it('returns short strings unchanged', () => {
    expect(truncateMiddle('abc')).toBe('abc');
  });
});
