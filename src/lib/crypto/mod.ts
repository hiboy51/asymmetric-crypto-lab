/**
 * Modular arithmetic for the teaching library.
 *
 * Everything here is pure BigInt arithmetic with no dependencies. Inputs may be
 * negative; results are always normalised into `[0, |m|)`. The Miller–Rabin
 * implementation is deterministic for a given `n` (fixed small bases followed by
 * a seed derived from `n`) so traces and tests replay identically.
 */

function absBigInt(value: bigint): bigint {
  return value < 0n ? -value : value;
}

/** `a mod m`, always in `[0, |m|)`. Throws when `m` is zero. */
export function mod(a: bigint, m: bigint): bigint {
  const modulus = absBigInt(m);
  if (modulus === 0n) throw new RangeError('mod: modulus must be non-zero');
  const remainder = a % modulus;
  return remainder < 0n ? remainder + modulus : remainder;
}

/** Square-and-multiply modular exponentiation. `exp = 0` returns `1 % m`. */
export function modPow(base: bigint, exp: bigint, m: bigint): bigint {
  if (exp < 0n) throw new RangeError('modPow: exponent must be non-negative');
  const modulus = absBigInt(m);
  if (modulus === 0n) throw new RangeError('modPow: modulus must be non-zero');

  let result = 1n % modulus;
  let factor = mod(base, modulus);
  let exponent = exp;

  while (exponent > 0n) {
    if ((exponent & 1n) === 1n) result = (result * factor) % modulus;
    factor = (factor * factor) % modulus;
    exponent >>= 1n;
  }
  return result;
}

/**
 * Extended Euclid: returns `{ g, x, y }` with `a·x + b·y = g = gcd(a, b)` and
 * `g >= 0`. `egcd(0, 0)` returns `{ g: 0n, x: 1n, y: 0n }`.
 */
export function egcd(a: bigint, b: bigint): { g: bigint; x: bigint; y: bigint } {
  const signA = a < 0n ? -1n : 1n;
  const signB = b < 0n ? -1n : 1n;

  let oldR = absBigInt(a);
  let r = absBigInt(b);
  let oldS = 1n;
  let s = 0n;
  let oldT = 0n;
  let t = 1n;

  while (r !== 0n) {
    const q = oldR / r;
    [oldR, r] = [r, oldR - q * r];
    [oldS, s] = [s, oldS - q * s];
    [oldT, t] = [t, oldT - q * t];
  }

  return { g: oldR, x: oldS * signA, y: oldT * signB };
}

/** Greatest common divisor, always non-negative. `gcd(0, 0)` is `0`. */
export function gcd(a: bigint, b: bigint): bigint {
  let x = absBigInt(a);
  let y = absBigInt(b);
  while (y !== 0n) {
    const remainder = x % y;
    x = y;
    y = remainder;
  }
  return x;
}

/**
 * Multiplicative inverse of `a` modulo `m`, in `[0, m)`.
 * Throws when `|m| <= 1` or when `a` and `m` are not coprime.
 */
export function modInverse(a: bigint, m: bigint): bigint {
  const modulus = absBigInt(m);
  if (modulus <= 1n) throw new RangeError('modInverse: modulus must be greater than 1');

  const { g, x } = egcd(mod(a, modulus), modulus);
  if (g !== 1n) throw new Error('modInverse: inverse does not exist (a and m are not coprime)');
  return mod(x, modulus);
}

const SMALL_PRIMES: readonly bigint[] = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];

/**
 * Deterministic Miller–Rabin bases: the fixed small primes first, then a 64-bit
 * LCG seeded from `n` when more rounds are requested. Same `n` and `rounds`
 * always produce the same bases, which keeps demos reproducible.
 */
function millerRabinBases(n: bigint, rounds: number): bigint[] {
  const bases: bigint[] = [];
  for (const candidate of SMALL_PRIMES) {
    if (bases.length >= rounds) break;
    if (candidate < n - 1n) bases.push(candidate);
  }

  let state = ((n >> 1n) ^ 0x9e3779b97f4a7c15n) & 0xffffffffffffffffn;
  const range = n - 3n;
  while (bases.length < rounds) {
    state = (state * 6364136223846793005n + 1442695040888963407n) & 0xffffffffffffffffn;
    bases.push(2n + (state % range));
  }
  return bases;
}

/**
 * Miller–Rabin probable-prime test with small-prime trial division.
 * `rounds` defaults to 16; a composite slips through with probability at most
 * `4^-rounds` for random bases.
 */
export function isProbablePrime(n: bigint, rounds = 16): boolean {
  if (n < 2n) return false;

  for (const prime of SMALL_PRIMES) {
    if (n === prime) return true;
    if (n % prime === 0n) return false;
  }

  const nMinusOne = n - 1n;
  let d = nMinusOne;
  let s = 0;
  while ((d & 1n) === 0n) {
    d >>= 1n;
    s += 1;
  }

  const requested = Number.isFinite(rounds) ? Math.floor(rounds) : 16;
  const baseCount = Math.max(1, requested);
  for (const base of millerRabinBases(n, baseCount)) {
    let x = modPow(base, d, n);
    if (x === 1n || x === nMinusOne) continue;

    let composite = true;
    for (let r = 1; r < s; r += 1) {
      x = (x * x) % n;
      if (x === nMinusOne) {
        composite = false;
        break;
      }
    }
    if (composite) return false;
  }
  return true;
}
