import { isProbablePrime } from './mod';

/**
 * Mulberry32 PRNG. Fast, seedable and deterministic: the same seed yields the
 * same stream, which lets every chapter replay the exact same numbers.
 * Returns a float in `[0, 1)`.
 */
export function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return function next(): number {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 0x100000000;
  };
}

/**
 * Generate a probable prime with exactly `bits` bits.
 * The highest and lowest bits are forced so the result is always odd and
 * never smaller than `2^(bits-1)`; candidates are then Miller–Rabin tested.
 */
export function randomPrime(bits: number, rng: () => number): bigint {
  if (!Number.isInteger(bits) || bits < 8) {
    throw new RangeError('randomPrime: bits must be an integer >= 8');
  }

  const byteLength = Math.ceil(bits / 8);
  const excessBits = BigInt(byteLength * 8 - bits);
  const highBit = 1n << BigInt(bits - 1);

  for (;;) {
    let candidate = 0n;
    for (let i = 0; i < byteLength; i += 1) {
      const byte = Math.floor(rng() * 256) & 0xff;
      candidate = (candidate << 8n) | BigInt(byte);
    }
    candidate >>= excessBits;
    candidate |= highBit | 1n;

    if (isProbablePrime(candidate)) return candidate;
  }
}
