import type { TraceStep } from '../types';
import { gcd, isProbablePrime, mod, modInverse, modPow } from './mod';
import { l10n, traceState } from './state';

export interface RsaKey {
  p: bigint;
  q: bigint;
  n: bigint;
  phi: bigint;
  e: bigint;
  d: bigint;
}

/** Validate the textbook inputs and derive an RSA key pair. */
export function rsaKeygen(p: bigint, q: bigint, e: bigint): RsaKey {
  if (p === q) throw new Error('rsaKeygen: p and q must be distinct primes');
  if (!isProbablePrime(p)) throw new Error('rsaKeygen: p must be prime');
  if (!isProbablePrime(q)) throw new Error('rsaKeygen: q must be prime');

  const n = p * q;
  const phi = (p - 1n) * (q - 1n);
  if (e <= 1n || e >= phi) throw new Error('rsaKeygen: e must satisfy 1 < e < phi');
  if (gcd(e, phi) !== 1n) throw new Error('rsaKeygen: e must be coprime to phi');

  const d = modInverse(e, phi);
  return { p, q, n, phi, e, d };
}

export function encrypt(m: bigint, e: bigint, n: bigint): bigint {
  return modPow(m, e, n);
}

export function decrypt(c: bigint, d: bigint, n: bigint): bigint {
  return modPow(c, d, n);
}

export function sign(m: bigint, d: bigint, n: bigint): bigint {
  return modPow(m, d, n);
}

export function verify(s: bigint, e: bigint, n: bigint): bigint {
  return modPow(s, e, n);
}

/**
 * Exactly eleven trace steps from two primes to the one-way argument.
 * The canonical state keys are always present; `m` is shown from the start
 * because the message is an input, while `n`, `phi`, `e`, `d`, `c` appear as
 * they are computed.
 */
export function rsaTrace(p: bigint, q: bigint, e: bigint, m: bigint): TraceStep[] {
  const { n, phi, d } = rsaKeygen(p, q, e);
  const c = encrypt(m, e, n);
  const recovered = decrypt(c, d, n);
  const message = mod(m, n);
  const verified = recovered === message;

  return [
    {
      id: 'rsa-primes',
      label: l10n('① 选两个素数 p、q', '1. Pick two primes p and q'),
      detail: l10n(
        `p=${p}、q=${q} 都是素数；后面所有数字都从它们推出来。`,
        `p = ${p} and q = ${q} are both prime. Every number below is derived from them.`,
      ),
      state: traceState({ p, q, m }),
      highlight: ['p', 'q'],
    },
    {
      id: 'rsa-modulus',
      label: l10n('② 计算 n = p·q', '2. Compute n = p·q'),
      detail: l10n(
        `n = p × q = ${p} × ${q} = ${n}。n 会公开，但 p、q 必须保密。`,
        `n = p × q = ${p} × ${q} = ${n}. n is public, but p and q must stay secret.`,
      ),
      state: traceState({ p, q, n, m }),
      highlight: ['n'],
    },
    {
      id: 'rsa-phi',
      label: l10n('③ 计算欧拉函数 φ = (p−1)(q−1)', '3. Compute Euler\'s totient φ = (p−1)(q−1)'),
      detail: l10n(
        `φ = (p−1)(q−1) = ${p - 1n} × ${q - 1n} = ${phi}。只有知道 p、q 的人才能算出 φ。`,
        `φ = (p−1)(q−1) = ${p - 1n} × ${q - 1n} = ${phi}. Only someone who knows p and q can compute φ.`,
      ),
      state: traceState({ p, q, n, phi, m }),
      highlight: ['phi'],
    },
    {
      id: 'rsa-exponent',
      label: l10n('④ 选公钥指数 e', '4. Choose the public exponent e'),
      detail: l10n(
        `选 e=${e}，要求 1 < e < φ 且 gcd(e, φ) = 1。e 可以和 n 一起公开。`,
        `Pick e = ${e} with 1 < e < φ and gcd(e, φ) = 1. e may be published together with n.`,
      ),
      state: traceState({ p, q, n, phi, e, m }),
      highlight: ['e'],
    },
    {
      id: 'rsa-private-exponent',
      label: l10n('⑤ 用扩展欧几里得求 d', '5. Solve for d with extended Euclid'),
      detail: l10n(
        `解 e·d ≡ 1 (mod φ)，即 ${e}·d ≡ 1 (mod ${phi})，得到 d=${d}。`,
        `Solve e·d ≡ 1 (mod φ), i.e. ${e}·d ≡ 1 (mod ${phi}), which gives d = ${d}.`,
      ),
      state: traceState({ p, q, n, phi, e, d, m }),
      highlight: ['d'],
    },
    {
      id: 'rsa-public-key',
      label: l10n('⑥ 公开公钥 (n, e)', '6. Publish the public key (n, e)'),
      detail: l10n(
        `公钥 (n, e) = (${n}, ${e}) 可以贴在网站上；任何人拿它加密。`,
        `The public key (n, e) = (${n}, ${e}) can be posted publicly; anyone may encrypt with it.`,
      ),
      state: traceState({ p, q, n, phi, e, d, m }),
      highlight: ['n', 'e'],
    },
    {
      id: 'rsa-encrypt',
      label: l10n('⑦ 用公钥加密 c = m^e mod n', '7. Encrypt with the public key: c = m^e mod n'),
      detail: l10n(
        `c = m^e mod n = ${m}^${e} mod ${n} = ${c}。密文可以公开传输。`,
        `c = m^e mod n = ${m}^${e} mod ${n} = ${c}. The ciphertext can travel in public.`,
      ),
      state: traceState({ p, q, n, phi, e, d, m, c }),
      highlight: ['c'],
    },
    {
      id: 'rsa-private-key',
      label: l10n('⑧ 保存私钥 (n, d)', '8. Keep the private key (n, d)'),
      detail: l10n(
        `私钥 (n, d) = (${n}, ${d}) 只留在自己手里，绝不分发。`,
        `The private key (n, d) = (${n}, ${d}) stays with its owner and is never shared.`,
      ),
      state: traceState({ p, q, n, phi, e, d, m, c }),
      highlight: ['d'],
    },
    {
      id: 'rsa-decrypt',
      label: l10n('⑨ 用私钥解密 m′ = c^d mod n', '9. Decrypt with the private key: m′ = c^d mod n'),
      detail: l10n(
        `m′ = c^d mod n = ${c}^${d} mod ${n} = ${recovered}。`,
        `m′ = c^d mod n = ${c}^${d} mod ${n} = ${recovered}.`,
      ),
      state: traceState({ p, q, n, phi, e, d, m, c }),
      highlight: ['c', 'd'],
    },
    {
      id: 'rsa-verify',
      label: l10n('⑩ 验证 m′ = m', '10. Check that m′ = m'),
      detail: l10n(
        `m′ = ${recovered}，原始 m = ${message}，两者${verified ? '相同 ✓' : '不同 ✗'}。`,
        `m′ = ${recovered} and the original m = ${message}; they ${verified ? 'match ✓' : 'differ ✗'}.`,
      ),
      state: traceState({ p, q, n, phi, e, d, m, c }),
      highlight: ['m'],
    },
    {
      id: 'rsa-why-hard',
      label: l10n('⑪ 外人为什么做不到', '11. Why an outsider cannot do it'),
      detail: l10n(
        `Eve 手里只有 n=${n}、e=${e} 和密文 c=${c}。没有 d，她需要 φ(n)，而求 φ(n) 等价于把 n 分解成 p·q。本演示的 n 很小，真实 RSA 的 n 有几百位。`,
        `Eve only has n = ${n}, e = ${e} and the ciphertext c = ${c}. Without d she needs φ(n), and computing φ(n) is as hard as factoring n into p·q. This demo's n is tiny; a real RSA modulus has hundreds of digits.`,
      ),
      state: traceState({ p, q, n, phi, e, d, m, c }),
      highlight: ['n', 'e', 'c'],
    },
  ];
}

/**
 * Exactly five trace steps for a signature.
 *
 * The API only receives the private exponent `d`, but verification needs the
 * public exponent `e`. It is therefore accepted as an optional fourth argument;
 * when omitted it is recovered by factoring the (teaching-sized) modulus.
 * For production-sized keys callers must pass `e` explicitly.
 */
export function signTrace(m: bigint, d: bigint, n: bigint, publicExponent?: bigint): TraceStep[] {
  const h = mod(m, n);
  const s = modPow(h, d, n);
  const e = publicExponent ?? recoverPublicExponent(d, n);
  const checked = modPow(s, e, n);

  // Flip the lowest bit of the signature, then make sure the change is visible
  // even for tiny toy moduli where two signatures could coincide.
  let tamperedS = mod(s ^ 1n, n);
  let tamperedH = modPow(tamperedS, e, n);
  for (let offset = 2n; tamperedH === h && offset < 10n; offset += 1n) {
    tamperedS = mod(s + offset, n);
    tamperedH = modPow(tamperedS, e, n);
  }

  return [
    {
      id: 'sig-digest',
      label: l10n('① 取摘要 h', '1. Start from a digest h'),
      detail: l10n(
        `先取摘要 h = m mod n = ${h}。教学演示用这个简化摘要；真实签名用 SHA-256 等哈希。`,
        `Start from a digest h = m mod n = ${h}. This demo uses a simplified digest; real signatures hash with SHA-256 or similar.`,
      ),
      state: traceState({ n, m, h, s: '—' }),
      highlight: ['h'],
    },
    {
      id: 'sig-sign',
      label: l10n('② 用私钥计算 s = h^d mod n', '2. Sign with the private key: s = h^d mod n'),
      detail: l10n(
        `s = h^d mod n = ${h}^${d} mod ${n} = ${s}。只有持有私钥 d 的人能算出 s。`,
        `s = h^d mod n = ${h}^${d} mod ${n} = ${s}. Only the holder of the private exponent d can produce s.`,
      ),
      state: traceState({ n, d, m, h, s }),
      highlight: ['s'],
    },
    {
      id: 'sig-publish',
      label: l10n('③ 公布 (h, s)', '3. Publish (h, s)'),
      detail: l10n(
        `把 (h, s) = (${h}, ${s}) 随消息一起发出，任何人都能拿到。`,
        `Send (h, s) = (${h}, ${s}) along with the message; anyone can read both.`,
      ),
      state: traceState({ n, d, m, h, s }),
      highlight: ['h', 's'],
    },
    {
      id: 'sig-verify',
      label: l10n("④ 用公钥验证 h′ = s^e mod n", '4. Verify with the public key: h′ = s^e mod n'),
      detail: l10n(
        `验证者用公钥指数 e=${e} 计算 h′ = s^e mod n = ${s}^${e} mod ${n} = ${checked}${checked === h ? '，与公布的 h 一致 ✓' : '，与公布的 h 不一致 ✗'}。`,
        `The verifier uses the public exponent e = ${e}: h′ = s^e mod n = ${s}^${e} mod ${n} = ${checked}${checked === h ? ', matching the published h ✓' : ', which does not match h ✗'}.`,
      ),
      state: traceState({ n, e, d, m, h, s, h2: checked, s2: '—' }),
      highlight: ['e', 'h2'],
    },
    {
      id: 'sig-tamper',
      label: l10n('⑤ 篡改一位，验证失败', '5. Flip one bit and verification fails'),
      detail: l10n(
        `把 s 的最低位翻转得到 s′=${tamperedS}，再验证得 h′=${tamperedH}，与 h=${h} 不同，验签失败。`,
        `Flip the lowest bit of s to get s′ = ${tamperedS}; verification now yields h′ = ${tamperedH}, which differs from h = ${h}. The signature is rejected.`,
      ),
      state: traceState({ n, e, d, m, h, s, h2: tamperedH, s2: tamperedS }),
      highlight: ['h2'],
    },
  ];
}

/** Trial division good enough for the toy moduli used in the lessons. */
function smallestFactor(n: bigint): bigint {
  if (n % 2n === 0n) return 2n;
  const limit = 1_000_000n;
  for (let factor = 3n; factor * factor <= n && factor <= limit; factor += 2n) {
    if (n % factor === 0n) return factor;
  }
  return n;
}

function recoverPublicExponent(d: bigint, n: bigint): bigint {
  if (n < 4n) throw new Error('signTrace: cannot recover the public exponent; pass e explicitly');

  const p = smallestFactor(n);
  if (p === n) throw new Error('signTrace: cannot factor this modulus; pass the public exponent e explicitly');
  const q = n / p;
  if (!isProbablePrime(q)) {
    throw new Error('signTrace: cannot factor this modulus; pass the public exponent e explicitly');
  }

  const phi = (p - 1n) * (q - 1n);
  return modInverse(d, phi);
}
