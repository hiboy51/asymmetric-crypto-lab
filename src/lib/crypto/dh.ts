import type { TraceStep } from '../types';
import { modPow } from './mod';
import { l10n, traceState } from './state';

export interface DhResult {
  p: bigint;
  g: bigint;
  a: bigint;
  b: bigint;
  A: bigint;
  B: bigint;
  s: bigint;
}

/**
 * One round of Diffie–Hellman. `a` and `b` are Alice's and Bob's secret
 * exponents; `A` and `B` their public values; `s` the shared secret.
 */
export function dh(p: bigint, g: bigint, a: bigint, b: bigint): DhResult {
  const A = modPow(g, a, p);
  const B = modPow(g, b, p);
  const s = modPow(B, a, p);
  return { p, g, a, b, A, B, s };
}

/**
 * Exactly nine trace steps. The canonical state keys stay present, and the
 * DH-specific keys `g`, `a`, `b`, `A`, `B` are added on top (they are not part
 * of the RSA-oriented canonical set but are essential to the lesson).
 */
export function dhTrace(p: bigint, g: bigint, a: bigint, b: bigint): TraceStep[] {
  const { A, B, s } = dh(p, g, a, b);

  return [
    {
      id: 'dh-params',
      label: l10n('① 公开参数 p、g', '1. Public parameters p and g'),
      detail: l10n(
        `Alice 与 Bob 在公开信道上约定质数 p=${p} 和生成元 g=${g}；Eve 能听到这两个数。`,
        `Alice and Bob agree on the prime p = ${p} and generator g = ${g} over a public channel. Eve hears both.`,
      ),
      state: traceState({ p, g, a: '—', b: '—', A: '—', B: '—', s: '—' }),
      highlight: ['p'],
    },
    {
      id: 'dh-alice-secret',
      label: l10n('② Alice 选私钥 a', '2. Alice chooses secret a'),
      detail: l10n(
        `Alice 私下选一个随机指数 a=${a}，只留在自己的机器上。`,
        `Alice picks a random secret exponent a = ${a} and keeps it on her machine.`,
      ),
      state: traceState({ p, g, a, b: '—', A: '—', B: '—', s: '—' }),
      highlight: ['a'],
    },
    {
      id: 'dh-alice-public',
      label: l10n('③ Alice 算出 A = g^a mod p', '3. Alice computes A = g^a mod p'),
      detail: l10n(
        `Alice 计算 A = g^a mod p = ${g}^${a} mod ${p} = ${A}，把 A 发给 Bob。`,
        `Alice computes A = g^a mod p = ${g}^${a} mod ${p} = ${A} and sends A to Bob.`,
      ),
      state: traceState({ p, g, a, b: '—', A, B: '—', s: '—' }),
      highlight: ['A'],
    },
    {
      id: 'dh-bob-secret',
      label: l10n('④ Bob 选私钥 b', '4. Bob chooses secret b'),
      detail: l10n(
        `Bob 私下选一个随机指数 b=${b}，同样不外发。`,
        `Bob picks his own secret exponent b = ${b} and keeps it private too.`,
      ),
      state: traceState({ p, g, a, b, A, B: '—', s: '—' }),
      highlight: ['b'],
    },
    {
      id: 'dh-bob-public',
      label: l10n('⑤ Bob 算出 B = g^b mod p', '5. Bob computes B = g^b mod p'),
      detail: l10n(
        `Bob 计算 B = g^b mod p = ${g}^${b} mod ${p} = ${B}，把 B 发给 Alice。`,
        `Bob computes B = g^b mod p = ${g}^${b} mod ${p} = ${B} and sends B to Alice.`,
      ),
      state: traceState({ p, g, a, b, A, B, s: '—' }),
      highlight: ['B'],
    },
    {
      id: 'dh-exchange',
      label: l10n('⑥ 交换 A 与 B', '6. Exchange A and B'),
      detail: l10n(
        `现在 Alice 有 B、Bob 有 A；Eve 只看到 p、g、A、B，拿不到 a 或 b。`,
        `Alice now holds B and Bob holds A. Eve sees p, g, A and B, but neither a nor b.`,
      ),
      state: traceState({ p, g, a, b, A, B, s: '—' }),
      highlight: ['A', 'B'],
    },
    {
      id: 'dh-alice-shared',
      label: l10n('⑦ Alice 算 s = B^a mod p', '7. Alice computes s = B^a mod p'),
      detail: l10n(
        `Alice 用自己的秘密算 s = B^a mod p = ${B}^${a} mod ${p} = ${s}。`,
        `Alice combines her secret with B: s = B^a mod p = ${B}^${a} mod ${p} = ${s}.`,
      ),
      state: traceState({ p, g, a, b, A, B, s }),
      highlight: ['s'],
    },
    {
      id: 'dh-bob-shared',
      label: l10n('⑧ Bob 算 s = A^b mod p', '8. Bob computes s = A^b mod p'),
      detail: l10n(
        `Bob 用自己的秘密算 s = A^b mod p = ${A}^${b} mod ${p} = ${s}，结果与 Alice 相同。`,
        `Bob computes s = A^b mod p = ${A}^${b} mod ${p} = ${s} — the same value as Alice's.`,
      ),
      state: traceState({ p, g, a, b, A, B, s }),
      highlight: ['s'],
    },
    {
      id: 'dh-conclusion',
      label: l10n('⑨ 结论：两把 s 相同', '9. Same key on both sides'),
      detail: l10n(
        `双方得到同一把钥匙 s=${s}。Eve 想从 p、g、A、B 反推出 a 或 b，必须解离散对数问题。`,
        `Both sides hold the same key s = ${s}. To recover it, Eve would have to solve a discrete logarithm from p, g, A and B.`,
      ),
      state: traceState({ p, g, a, b, A, B, s }),
      highlight: ['s'],
    },
  ];
}
