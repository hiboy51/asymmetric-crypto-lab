import { describe, expect, it } from 'vitest';
import { isProbablePrime } from '../../../src/lib/crypto/mod';
import { createRng, randomPrime } from '../../../src/lib/crypto/rng';

describe('createRng', () => {
  it('replays the same stream for the same seed', () => {
    const first = createRng(20240601);
    const second = createRng(20240601);
    for (let i = 0; i < 20; i += 1) {
      expect(first()).toBe(second());
    }
  });

  it('produces different streams for different seeds', () => {
    const first = createRng(1);
    const second = createRng(2);
    const firstValues = Array.from({ length: 10 }, () => first());
    const secondValues = Array.from({ length: 10 }, () => second());
    expect(firstValues).not.toEqual(secondValues);
  });

  it('stays within [0, 1) over 1000 draws', () => {
    const rng = createRng(42);
    for (let i = 0; i < 1000; i += 1) {
      const value = rng();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});

describe('randomPrime', () => {
  it('produces an exact bit length, an odd value and a probable prime', () => {
    const rng = createRng(7);
    for (const bits of [8, 16, 32, 64]) {
      const prime = randomPrime(bits, rng);
      expect(prime.toString(2).length, `bits=${bits}`).toBe(bits);
      expect(prime & 1n).toBe(1n);
      expect(isProbablePrime(prime)).toBe(true);
    }
  });

  it('is deterministic for a fixed seed', () => {
    expect(randomPrime(64, createRng(99))).toBe(randomPrime(64, createRng(99)));
  });

  it('gives different primes for different seeds', () => {
    expect(randomPrime(128, createRng(1))).not.toBe(randomPrime(128, createRng(2)));
  });

  it('produces a 128-bit probable prime', () => {
    const prime = randomPrime(128, createRng(2026));
    expect(prime.toString(2).length).toBe(128);
    expect(isProbablePrime(prime)).toBe(true);
  });

  it('rejects bit sizes below 8', () => {
    const rng = createRng(1);
    expect(() => randomPrime(7, rng)).toThrow(RangeError);
    expect(() => randomPrime(0, rng)).toThrow(RangeError);
    expect(() => randomPrime(-8, rng)).toThrow(RangeError);
    expect(() => randomPrime(8.5, rng)).toThrow(RangeError);
  });
});
