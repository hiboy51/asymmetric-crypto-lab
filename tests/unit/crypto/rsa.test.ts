import { describe, expect, it } from 'vitest';
import { modPow } from '../../../src/lib/crypto/mod';
import {
  decrypt,
  encrypt,
  rsaKeygen,
  rsaTrace,
  sign,
  signTrace,
  verify,
} from '../../../src/lib/crypto/rsa';

describe('rsaKeygen', () => {
  it('derives the textbook key from p=61, q=53, e=17', () => {
    const key = rsaKeygen(61n, 53n, 17n);
    expect(key.n).toBe(3233n);
    expect(key.phi).toBe(3120n);
    expect(key.e).toBe(17n);
    expect(key.d).toBe(2753n);
  });

  it('rejects p equal to q', () => {
    expect(() => rsaKeygen(61n, 61n, 17n)).toThrow(/distinct/);
  });

  it('rejects a non-prime p or q', () => {
    expect(() => rsaKeygen(60n, 53n, 17n)).toThrow(/prime/);
    expect(() => rsaKeygen(61n, 52n, 17n)).toThrow(/prime/);
  });

  it('requires 1 < e < phi', () => {
    expect(() => rsaKeygen(61n, 53n, 1n)).toThrow(/phi/);
    expect(() => rsaKeygen(61n, 53n, 0n)).toThrow(/phi/);
    expect(() => rsaKeygen(61n, 53n, 3120n)).toThrow(/phi/);
    expect(() => rsaKeygen(61n, 53n, 3121n)).toThrow(/phi/);
  });

  it('requires e to be coprime to phi', () => {
    expect(() => rsaKeygen(61n, 53n, 13n)).toThrow(/coprime/);
    expect(() => rsaKeygen(61n, 53n, 10n)).toThrow(/coprime/);
  });
});

describe('RSA encryption', () => {
  it('matches the textbook ciphertext for m=65', () => {
    expect(encrypt(65n, 17n, 3233n)).toBe(2790n);
  });

  it('decrypts back to the plaintext', () => {
    const key = rsaKeygen(61n, 53n, 17n);
    const ciphertext = encrypt(65n, key.e, key.n);
    expect(decrypt(ciphertext, key.d, key.n)).toBe(65n);
  });

  it('round-trips with a larger key and e=65537', () => {
    const key = rsaKeygen(1009n, 1013n, 65537n);
    const message = 12345n;
    expect(decrypt(encrypt(message, key.e, key.n), key.d, key.n)).toBe(message);
  });
});

describe('RSA signatures', () => {
  it('verifies a signature made with the private exponent', () => {
    const key = rsaKeygen(61n, 53n, 17n);
    const signature = sign(65n, key.d, key.n);
    expect(verify(signature, key.e, key.n)).toBe(65n);
  });

  it('rejects a tampered signature', () => {
    const key = rsaKeygen(61n, 53n, 17n);
    const signature = sign(65n, key.d, key.n);
    expect(verify((signature + 1n) % key.n, key.e, key.n)).not.toBe(65n);
  });

  it('signs with the same exponent as modular exponentiation', () => {
    expect(sign(65n, 2753n, 3233n)).toBe(modPow(65n, 2753n, 3233n));
  });
});

describe('rsaTrace', () => {
  it('has exactly eleven steps', () => {
    expect(rsaTrace(61n, 53n, 17n, 65n)).toHaveLength(11);
  });

  it('fills n, phi, e, d and c in narrative order', () => {
    const steps = rsaTrace(61n, 53n, 17n, 65n);
    expect(steps[0]?.state.c).toBe('—');
    expect(steps[1]?.state.n).toBe('3233');
    expect(steps[1]?.state.phi).toBe('—');
    expect(steps[2]?.state.phi).toBe('3120');
    expect(steps[3]?.state.e).toBe('17');
    expect(steps[4]?.state.d).toBe('2753');
    expect(steps[6]?.state.c).toBe('2790');
    expect(steps[9]?.state.m).toBe('65');
  });

  it('uses unique step ids', () => {
    const ids = rsaTrace(61n, 53n, 17n, 65n).map((step) => step.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('rejects invalid key material', () => {
    expect(() => rsaTrace(60n, 53n, 17n, 65n)).toThrow(/prime/);
    expect(() => rsaTrace(61n, 53n, 13n, 65n)).toThrow(/coprime/);
  });
});

describe('signTrace', () => {
  it('has exactly five steps', () => {
    expect(signTrace(65n, 2753n, 3233n, 17n)).toHaveLength(5);
  });

  it('recovers the public exponent from the private key when omitted', () => {
    const implicit = signTrace(65n, 2753n, 3233n);
    const explicit = signTrace(65n, 2753n, 3233n, 17n);
    expect(implicit).toEqual(explicit);
    expect(implicit[3]?.state.h2).toBe('65');
    expect(implicit[4]?.state.h2).not.toBe('65');
  });

  it('shows a verification mismatch after flipping one bit', () => {
    const steps = signTrace(65n, 2753n, 3233n, 17n);
    expect(steps[0]?.state.h).toBe('65');
    expect(steps[1]?.state.s).toBe('588');
    expect(steps[3]?.state.h2).toBe('65');
    expect(steps[4]?.state.h2).not.toBe(steps[3]?.state.h);
    expect(steps[4]?.state.s2).not.toBe(steps[1]?.state.s);
  });

  it('throws when the exponent is missing and the modulus is prime', () => {
    expect(() => signTrace(65n, 5n, 101n)).toThrow(/public exponent|factor/);
  });
});
