import { describe, expect, it } from 'vitest';
import { buildHash, parseHash } from '../../src/lib/hashRoute';

describe('parseHash', () => {
  it('returns an empty route for an empty hash', () => {
    expect(parseHash('')).toEqual({ chapterId: null, step: 0 });
    expect(parseHash('#')).toEqual({ chapterId: null, step: 0 });
  });

  it('parses chapter and step', () => {
    expect(parseHash('#/ch03/4')).toEqual({ chapterId: 'ch03', step: 4 });
  });

  it('defaults the step to 0 when omitted', () => {
    expect(parseHash('#/ch01')).toEqual({ chapterId: 'ch01', step: 0 });
  });

  it('rejects negative and non-numeric steps', () => {
    expect(parseHash('#/ch02/-3').step).toBe(0);
    expect(parseHash('#/ch02/abc').step).toBe(0);
  });

  it('tolerates a leading slash-less hash', () => {
    expect(parseHash('#ch05/2')).toEqual({ chapterId: 'ch05', step: 2 });
  });
});

describe('buildHash', () => {
  it('round-trips through parseHash', () => {
    const hash = buildHash('ch04', 7);
    expect(hash).toBe('#/ch04/7');
    expect(parseHash(hash)).toEqual({ chapterId: 'ch04', step: 7 });
  });

  it('clamps negative steps to zero', () => {
    expect(buildHash('ch00', -2)).toBe('#/ch00/0');
  });
});
