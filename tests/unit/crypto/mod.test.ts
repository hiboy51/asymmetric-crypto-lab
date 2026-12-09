import { describe, expect, it } from 'vitest';
import { egcd, gcd, isProbablePrime, mod, modInverse, modPow } from '../../../src/lib/crypto/mod';
import { createRng, randomPrime } from '../../../src/lib/crypto/rng';

/** Uniform-ish BigInt below `maxExclusive`, driven by the seeded PRNG. */
function randomBigInt(rng: () => number, maxExclusive: bigint): bigint {
  const bitLength = maxExclusive.toString(2).length;
  let value = 0n;
  for (let i = 0; i < bitLength; i += 1) {
    value = (value << 1n) | (rng() < 0.5 ? 0n : 1n);
  }
  return value % maxExclusive;
}

/** Deliberately naive repeated multiplication: the reference implementation. */
function naiveModPow(base: bigint, exp: bigint, m: bigint): bigint {
  let result = 1n % m;
  for (let i = 0n; i < exp; i += 1n) {
    result = mod(result * base, m);
  }
  return result;
}

describe('mod', () => {
  it('returns a non-negative result for negative dividends and moduli', () => {
    expect(mod(-7n, 5n)).toBe(3n);
    expect(mod(7n, -5n)).toBe(2n);
    expect(mod(-7n, -5n)).toBe(3n);
    expect(mod(7n, 5n)).toBe(2n);
  });

  it('returns zero when the modulus is one', () => {
    expect(mod(123456789n, 1n)).toBe(0n);
    expect(mod(-42n, 1n)).toBe(0n);
  });

  it('throws for a zero modulus', () => {
    expect(() => mod(1n, 0n)).toThrow(RangeError);
  });
});

describe('modPow', () => {
  it('returns 1 mod m when the exponent is zero', () => {
    expect(modPow(7n, 0n, 13n)).toBe(1n);
    expect(modPow(0n, 0n, 7n)).toBe(1n);
    expect(modPow(5n, 0n, 1n)).toBe(0n);
  });

  it('matches a naive loop on 100 seeded random cases', () => {
    const rng = createRng(0x5eed);
    for (let caseIndex = 0; caseIndex < 100; caseIndex += 1) {
      const base = randomBigInt(rng, 2001n) - 1000n;
      const exp = randomBigInt(rng, 41n);
      const m = 2n + randomBigInt(rng, 4999n);
      expect(modPow(base, exp, m), `case ${caseIndex}`).toBe(naiveModPow(base, exp, m));
    }
  });

  it('agrees with Fermat\'s little theorem for big exponents', () => {
    expect(modPow(2n, 22n, 23n)).toBe(1n);
    expect(modPow(3n, 100n, 7n)).toBe(4n);
    const prime = 1_000_000_007n;
    expect(modPow(2n, prime - 1n, prime)).toBe(1n);
  });

  it('normalises negative bases before exponentiating', () => {
    expect(modPow(-2n, 3n, 5n)).toBe(2n);
    expect(modPow(-2n, 4n, 5n)).toBe(1n);
    expect(modPow(-3n, 7n, 11n)).toBe(naiveModPow(-3n, 7n, 11n));
  });

  it('throws for negative exponents or a zero modulus', () => {
    expect(() => modPow(2n, -1n, 5n)).toThrow(RangeError);
    expect(() => modPow(2n, 5n, 0n)).toThrow(RangeError);
  });
});

describe('egcd', () => {
  it('satisfies a·x + b·y = g = gcd(a, b)', () => {
    const pairs: Array<[bigint, bigint]> = [
      [240n, 46n],
      [17n, 3120n],
      [-3n, 5n],
      [0n, 5n],
      [5n, 0n],
      [0n, 0n],
      [-12n, -8n],
      [2n ** 100n, 3n ** 50n],
    ];
    for (const [a, b] of pairs) {
      const { g, x, y } = egcd(a, b);
      expect(g).toBe(gcd(a, b));
      expect(g >= 0n).toBe(true);
      expect(a * x + b * y).toBe(g);
    }
  });

  it('keeps the identity on 50 seeded random pairs', () => {
    const rng = createRng(0xabcd);
    for (let caseIndex = 0; caseIndex < 50; caseIndex += 1) {
      const a = randomBigInt(rng, 1_000_000_000n) - 500_000_000n;
      const b = randomBigInt(rng, 1_000_000_000n) - 500_000_000n;
      const { g, x, y } = egcd(a, b);
      expect(a * x + b * y, `case ${caseIndex}`).toBe(g);
      expect(g).toBe(gcd(a, b));
      expect(g >= 0n).toBe(true);
    }
  });

  it('uses the conventional identity for egcd(0, 0)', () => {
    expect(egcd(0n, 0n)).toEqual({ g: 0n, x: 1n, y: 0n });
  });
});

describe('gcd', () => {
  it('handles zero, negatives and coprime inputs', () => {
    expect(gcd(0n, 0n)).toBe(0n);
    expect(gcd(0n, 9n)).toBe(9n);
    expect(gcd(9n, 0n)).toBe(9n);
    expect(gcd(-12n, 18n)).toBe(6n);
    expect(gcd(17n, 5n)).toBe(1n);
    expect(gcd(-7n, -7n)).toBe(7n);
  });

  it('agrees with the g returned by egcd', () => {
    const rng = createRng(0x1234);
    for (let caseIndex = 0; caseIndex < 25; caseIndex += 1) {
      const a = randomBigInt(rng, 10n ** 12n);
      const b = randomBigInt(rng, 10n ** 12n);
      expect(gcd(a, b)).toBe(egcd(a, b).g);
    }
  });
});

describe('modInverse', () => {
  it('satisfies (a * inv) % m === 1 for every unit modulo 97', () => {
    const m = 97n;
    for (let a = 1n; a <= 50n; a += 1n) {
      const inverse = modInverse(a, m);
      expect(mod(a * inverse, m), `a=${a}`).toBe(1n);
      expect(inverse >= 0n && inverse < m).toBe(true);
    }
  });

  it('returns the RSA textbook inverse', () => {
    expect(modInverse(17n, 3120n)).toBe(2753n);
    expect(modInverse(3n, 11n)).toBe(4n);
  });

  it('handles negative inputs', () => {
    const inverse = modInverse(-3n, 11n);
    expect(inverse).toBe(7n);
    expect(mod(-3n * inverse, 11n)).toBe(1n);
  });

  it('throws when the inverse does not exist', () => {
    expect(() => modInverse(6n, 9n)).toThrow(/inverse/);
    expect(() => modInverse(0n, 7n)).toThrow(/inverse/);
  });

  it('throws for a modulus of one or less', () => {
    expect(() => modInverse(3n, 1n)).toThrow(RangeError);
    expect(() => modInverse(3n, -1n)).toThrow(RangeError);
  });
});

describe('isProbablePrime', () => {
  it('accepts small primes', () => {
    expect(isProbablePrime(2n)).toBe(true);
    expect(isProbablePrime(3n)).toBe(true);
    expect(isProbablePrime(97n)).toBe(true);
  });

  it('rejects 0, 1, composites and Carmichael numbers', () => {
    expect(isProbablePrime(0n)).toBe(false);
    expect(isProbablePrime(1n)).toBe(false);
    expect(isProbablePrime(4n)).toBe(false);
    expect(isProbablePrime(561n)).toBe(false);
    expect(isProbablePrime(1105n)).toBe(false);
    expect(isProbablePrime(-7n)).toBe(false);
  });

  it('accepts a large Mersenne prime', () => {
    expect(isProbablePrime(2n ** 127n - 1n)).toBe(true);
  });

  it('rejects a product of two generated 64-bit primes', () => {
    const rng = createRng(0xc0ffee);
    const p = randomPrime(64, rng);
    const q = randomPrime(64, rng);
    expect(isProbablePrime(p * q)).toBe(false);
  });

  it('accepts a prime regardless of the round count', () => {
    expect(isProbablePrime(104729n, 1)).toBe(true);
    expect(isProbablePrime(104729n, 3)).toBe(true);
    expect(isProbablePrime(104729n, 32)).toBe(true);
  });
});
