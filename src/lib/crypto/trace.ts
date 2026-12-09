import type { TraceStep } from '../types';
import { mod } from './mod';
import { l10n } from './state';

/**
 * Step-by-step modular exponentiation.
 *
 * Each binary digit of `exp` (most-significant bit first) gets one step, and a
 * final step reports the result. Step count is therefore
 * `bitLength(exp) + 1` — not `bitLength + popcount + 1`, because squaring and
 * multiplying are folded into the same per-bit step instead of emitting a
 * separate multiplication step for every set bit.
 */
export function modPowTrace(base: bigint, exp: bigint, modulus: bigint): TraceStep[] {
  if (exp < 0n) throw new RangeError('modPowTrace: exponent must be non-negative');

  const m = modulus < 0n ? -modulus : modulus;
  if (m === 0n) throw new RangeError('modPowTrace: modulus must be non-zero');

  const reducedBase = mod(base, m);
  const bits = exp.toString(2);

  const stateWith = (patch: Record<string, string>): Record<string, string> => ({
    base: base.toString(10),
    exp: exp.toString(10),
    mod: m.toString(10),
    bit: '—',
    square: '—',
    acc: '—',
    result: '—',
    ...patch,
  });

  if (exp === 0n) {
    const result = 1n % m;
    return [
      {
        id: 'modpow-zero',
        label: l10n('指数为 0', 'Exponent is zero'),
        detail: l10n(
          `任何数的 0 次方都按 1 处理：结果 = 1 mod ${m} = ${result}。`,
          `Anything raised to the power 0 is 1, so the result is 1 mod ${m} = ${result}.`,
        ),
        state: stateWith({ acc: result.toString(10), result: result.toString(10) }),
        highlight: ['result'],
      },
    ];
  }

  const steps: TraceStep[] = [];
  let acc = 1n % m;

  for (let index = 0; index < bits.length; index += 1) {
    const bit = bits[index] === '1' ? '1' : '0';
    const square = (acc * acc) % m;
    const next = bit === '1' ? (square * reducedBase) % m : square;
    acc = next;

    steps.push({
      id: `modpow-bit-${index + 1}`,
      label: l10n(
        `第 ${index + 1}/${bits.length} 位：bit = ${bit}`,
        `Bit ${index + 1}/${bits.length}: bit = ${bit}`,
      ),
      detail:
        bit === '1'
          ? l10n(
              `本位为 1：先平方得 ${square}，再乘底数 ${reducedBase}，累计值变为 ${acc}。`,
              `Bit is 1: square to ${square}, then multiply by the base ${reducedBase}; the accumulator becomes ${acc}.`,
            )
          : l10n(
              `本位为 0：只平方得 ${acc}，不乘底数。`,
              `Bit is 0: square only, giving ${acc}; the base is not multiplied in.`,
            ),
      state: stateWith({ bit, square: square.toString(10), acc: acc.toString(10) }),
      highlight: bit === '1' ? ['acc'] : ['square'],
    });
  }

  steps.push({
    id: 'modpow-result',
    label: l10n('结果', 'Result'),
    detail: l10n(
      `所有位处理完毕：${reducedBase}^${exp} mod ${m} = ${acc}。`,
      `All bits processed: ${reducedBase}^${exp} mod ${m} = ${acc}.`,
    ),
    state: stateWith({ acc: acc.toString(10), result: acc.toString(10) }),
    highlight: ['result'],
  });

  return steps;
}
