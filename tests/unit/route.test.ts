import { describe, expect, it } from 'vitest';
import { buildHash, parseHash } from '../../src/lib/hashRoute';

describe('parseHash', () => {
  it('returns an empty route for an empty hash', () => {
    expect(parseHash('')).toEqual({ chapterId: null, slot: null, step: 0, hasStep: false });
    expect(parseHash('#')).toEqual({ chapterId: null, slot: null, step: 0, hasStep: false });
  });

  it('parses chapter and step', () => {
    expect(parseHash('#/ch03/4')).toEqual({ chapterId: 'ch03', slot: null, step: 4, hasStep: true });
  });

  it('defaults the step to 0 when omitted', () => {
    expect(parseHash('#/ch01')).toEqual({ chapterId: 'ch01', slot: null, step: 0, hasStep: false });
  });

  it('parses a demo slot before the step', () => {
    expect(parseHash('#/ch04/sign/2')).toEqual({
      chapterId: 'ch04',
      slot: 'sign',
      step: 2,
      hasStep: true,
    });
  });

  it('rejects negative and non-numeric steps', () => {
    expect(parseHash('#/ch02/-3').step).toBe(0);
    expect(parseHash('#/ch02/abc').step).toBe(0);
  });

  it('tolerates a leading slash-less hash', () => {
    expect(parseHash('#ch05/2')).toEqual({ chapterId: 'ch05', slot: null, step: 2, hasStep: true });
  });
});

describe('buildHash', () => {
  it('round-trips through parseHash', () => {
    const hash = buildHash('ch04', 7);
    expect(hash).toBe('#/ch04/7');
    expect(parseHash(hash)).toEqual({ chapterId: 'ch04', slot: null, step: 7, hasStep: true });
  });

  it('keeps a demo slot', () => {
    const hash = buildHash('ch04', 2, 'sign');
    expect(hash).toBe('#/ch04/sign/2');
    expect(parseHash(hash).slot).toBe('sign');
  });

  it('clamps negative steps to zero', () => {
    expect(buildHash('ch00', -2)).toBe('#/ch00/0');
  });
});
