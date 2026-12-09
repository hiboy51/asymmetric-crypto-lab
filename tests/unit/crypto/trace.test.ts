import { describe, expect, it } from 'vitest';
import { modPow } from '../../../src/lib/crypto/mod';
import { modPowTrace } from '../../../src/lib/crypto/trace';

const bitLength = (value: bigint): number => value.toString(2).length;

describe('modPowTrace', () => {
  it('returns a single result step when the exponent is zero', () => {
    const steps = modPowTrace(7n, 0n, 13n);
    expect(steps).toHaveLength(1);
    expect(steps[0]?.state.result).toBe('1');
    expect(steps[0]?.state.acc).toBe('1');
  });

  it('uses one step per binary digit plus a final result step', () => {
    // Deliberate deviation from `bitLength + popcount + 1`: squaring and
    // multiplying are folded into the per-bit step, so the count is
    // `bitLength(exp) + 1` (the +1 is the final result step).
    for (const exp of [1n, 2n, 3n, 4n, 5n, 7n, 8n, 15n, 16n, 255n, 256n]) {
      const steps = modPowTrace(3n, exp, 101n);
      expect(steps.length, `exp=${exp}`).toBe(bitLength(exp) + 1);
    }
  });

  it('reports the same result as modPow', () => {
    const cases: Array<[bigint, bigint, bigint]> = [
      [2n, 10n, 1000n],
      [5n, 0n, 7n],
      [7n, 13n, 23n],
      [123n, 45n, 997n],
      [2n, 255n, 65537n],
      [17n, 2753n, 3233n],
    ];
    for (const [base, exp, modulus] of cases) {
      const steps = modPowTrace(base, exp, modulus);
      expect(steps.at(-1)?.state.result, `${base}^${exp} mod ${modulus}`).toBe(
        modPow(base, exp, modulus).toString(10),
      );
    }
  });

  it('walks the exponent bits from most significant to least significant', () => {
    const steps = modPowTrace(5n, 13n, 17n);
    const bits = steps
      .filter((step) => step.id.startsWith('modpow-bit-'))
      .map((step) => step.state.bit)
      .join('');
    expect(bits).toBe('1101');
  });

  it('keeps every state value as a decimal string or an em dash', () => {
    const steps = modPowTrace(7n, 13n, 23n);
    for (const step of steps) {
      for (const key of ['base', 'exp', 'mod', 'bit', 'square', 'acc', 'result']) {
        expect(step.state, `step ${step.id} key ${key}`).toHaveProperty(key);
        expect(step.state[key], `step ${step.id} key ${key}`).toMatch(/^(?:-?\d+|—)$/);
      }
    }
    expect(steps.at(-1)?.state.result).toBe('20');
    expect(steps.at(-1)?.highlight).toContain('result');
  });

  it('normalises a negative modulus', () => {
    const steps = modPowTrace(5n, 3n, -7n);
    expect(steps.at(-1)?.state.result).toBe('6');
    expect(steps.at(-1)?.state.mod).toBe('7');
  });

  it('labels every step in Chinese and English', () => {
    for (const step of modPowTrace(3n, 5n, 7n)) {
      expect(step.label.zh.trim()).not.toBe('');
      expect(step.label.en.trim()).not.toBe('');
      expect(step.detail?.zh.trim()).not.toBe('');
      expect(step.detail?.en.trim()).not.toBe('');
    }
  });

  it('throws for a negative exponent or a zero modulus', () => {
    expect(() => modPowTrace(2n, -1n, 7n)).toThrow(RangeError);
    expect(() => modPowTrace(2n, 3n, 0n)).toThrow(RangeError);
  });
});
