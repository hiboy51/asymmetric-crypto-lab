import { describe, expect, it } from 'vitest';
import { dh, dhTrace } from '../../../src/lib/crypto/dh';
import { modPow } from '../../../src/lib/crypto/mod';
import { TRACE_STATE_KEYS } from '../../../src/lib/crypto/state';

describe('dh', () => {
  it('reproduces the textbook vector p=23, g=5, a=6, b=15', () => {
    const result = dh(23n, 5n, 6n, 15n);
    expect(result.A).toBe(8n);
    expect(result.B).toBe(19n);
    expect(result.s).toBe(2n);
    expect(result.p).toBe(23n);
    expect(result.g).toBe(5n);
  });

  it('lets both sides reach the same secret', () => {
    const { p, a, b, A, B, s } = dh(23n, 5n, 6n, 15n);
    expect(modPow(B, a, p)).toBe(s);
    expect(modPow(A, b, p)).toBe(s);
  });

  it('works with a larger group', () => {
    const result = dh(997n, 7n, 123n, 456n);
    expect(result.A).toBe(modPow(7n, 123n, 997n));
    expect(result.B).toBe(modPow(7n, 456n, 997n));
    expect(result.s).toBe(modPow(result.B, 123n, 997n));
    expect(result.s).toBe(modPow(result.A, 456n, 997n));
  });

  it('handles a zero secret exponent as the identity', () => {
    const result = dh(23n, 5n, 0n, 15n);
    expect(result.A).toBe(1n);
    expect(result.s).toBe(1n);
  });
});

describe('dhTrace', () => {
  it('has exactly nine steps', () => {
    expect(dhTrace(23n, 5n, 6n, 15n)).toHaveLength(9);
  });

  it('uses unique step ids', () => {
    const ids = dhTrace(23n, 5n, 6n, 15n).map((step) => step.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('reveals A, B and s only when they are computed', () => {
    const steps = dhTrace(23n, 5n, 6n, 15n);
    expect(steps[0]?.state.a).toBe('—');
    expect(steps[0]?.state.A).toBe('—');
    expect(steps[1]?.state.a).toBe('6');
    expect(steps[1]?.state.A).toBe('—');
    expect(steps[2]?.state.A).toBe('8');
    expect(steps[3]?.state.b).toBe('15');
    expect(steps[4]?.state.B).toBe('19');
    expect(steps[5]?.state.A).toBe('8');
    expect(steps[5]?.state.B).toBe('19');
    expect(steps[6]?.state.s).toBe('2');
    expect(steps[8]?.state.s).toBe('2');
  });

  it('exposes the canonical state keys on every step', () => {
    for (const step of dhTrace(23n, 5n, 6n, 15n)) {
      for (const key of TRACE_STATE_KEYS) {
        expect(step.state, `step ${step.id} key ${key}`).toHaveProperty(key);
      }
    }
  });

  it('also carries the DH-specific keys g, a, b, A and B', () => {
    for (const step of dhTrace(23n, 5n, 6n, 15n)) {
      for (const key of ['g', 'a', 'b', 'A', 'B']) {
        expect(step.state, `step ${step.id} key ${key}`).toHaveProperty(key);
      }
    }
  });
});
