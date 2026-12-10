import { useMemo, useState } from 'react';
import { useLocale } from '../../i18n';
import { useDemoPlayback } from '../../lib/demo';
import { StepControls } from '../../components/ui/StepControls';
import { CompareColumn } from '../../components/ui/NumberBoard';
import { NumberCell } from '../../components/ui/NumberCell';
import { RangeControl } from '../../components/ui/RangeControl';
import { StatusPill } from '../../components/ui/StatusPill';
import { dhTrace } from '../../lib/crypto/dh';
import { modPow } from '../../lib/crypto/mod';
import { cn } from '../../lib/cn';
import type { L10n, TraceStep } from '../../lib/types';

const P = 23n;
const G = 5n;

/**
 * Candidate exponents for Eve's two handshakes. The search below always finds a
 * pair for a, b in [2, 20] with two different shared secrets and four different
 * visible numbers (E1, E2, s1, s2), preferring a pair whose keys also differ
 * from the honest shared secret.
 */
const EVE_EXPONENTS: readonly bigint[] = [
  7n, 11n, 13n, 17n, 19n, 5n, 3n, 2n, 9n, 21n, 4n, 8n, 6n, 10n, 12n, 14n, 16n, 18n, 20n,
];

const TEXT = {
  aliceSecret: { zh: 'Alice 的私钥 a', en: "Alice's secret a" },
  bobSecret: { zh: 'Bob 的私钥 b', en: "Bob's secret b" },
  publicTitle: { zh: '公开参数', en: 'Public' },
  publicRole: { zh: '人人可见', en: 'visible to all' },
  aliceRole: { zh: 'a 保密', en: 'a stays secret' },
  bobRole: { zh: 'b 保密', en: 'b stays secret' },
  eveRole: { zh: '被动窃听', en: 'eavesdropper' },
  eveRoleMitm: { zh: '中间人', en: 'middleman' },
  pLabel: { zh: 'p（质数）', en: 'p (prime)' },
  gLabel: { zh: 'g（生成元）', en: 'g (generator)' },
  aLabel: { zh: 'a（私密）', en: 'a (secret)' },
  bLabel: { zh: 'b（私密）', en: 'b (secret)' },
  aPublicLabel: { zh: 'A = g^a', en: 'A = g^a' },
  bPublicLabel: { zh: 'B = g^b', en: 'B = g^b' },
  aliceSharedLabel: { zh: 's = B^a', en: 's = B^a' },
  bobSharedLabel: { zh: 's = A^b', en: 's = A^b' },
  aliceMitmLabel: { zh: 's₁ = E₁^a', en: 's₁ = E₁^a' },
  bobMitmLabel: { zh: 's₂ = E₂^b', en: 's₂ = E₂^b' },
  eveMitmLabel1: { zh: 's₁ = A^e₁', en: 's₁ = A^e₁' },
  eveMitmLabel2: { zh: 's₂ = B^e₂', en: 's₂ = B^e₂' },
  eveSeenA: { zh: 'A（截获）', en: 'A (captured)' },
  eveSeenB: { zh: 'B（截获）', en: 'B (captured)' },
  eveUnknowns: { zh: 'a、b、s = ?', en: 'a, b, s = ?' },
  modNote: { zh: '全部运算 mod p', en: 'all arithmetic mod p' },
  markerNote: { zh: '▸ = 当前步', en: '▸ = this step' },
  noInvert: { zh: '可行时间内算不出 a / b', en: 'a / b out of reach' },
  sDiffer: { zh: 's₁ ≠ s₂', en: 's₁ ≠ s₂' },
  mitmTitle: { zh: '中间人攻击', en: 'Man-in-the-middle' },
  on: { zh: '开', en: 'on' },
  off: { zh: '关', en: 'off' },
  mitmHintOff: {
    zh: '开启后，Eve 分别与 Alice、Bob 协商，得到两把不同的密钥。',
    en: 'Turn on: Eve negotiates with Alice and Bob separately and ends up with two different keys.',
  },
  conclusion: {
    zh: '结论：Eve 只有 p、g、A、B，在可行时间内算不出 a 或 b。',
    en: 'Conclusion: Eve has only p, g, A and B; a and b cannot be recovered in feasible time.',
  },
} satisfies Record<string, L10n>;

const MITM_LABELS: readonly L10n[] = [
  { zh: '① 公开参数 p、g', en: '1. Public parameters p and g' },
  { zh: '② Alice 选私钥 a', en: '2. Alice chooses secret a' },
  { zh: '③ Eve 截获 A', en: '3. Eve captures A' },
  { zh: '④ Bob 选私钥 b', en: '4. Bob chooses secret b' },
  { zh: '⑤ Eve 截获 B', en: '5. Eve captures B' },
  { zh: '⑥ Eve 替换为 E₁、E₂', en: '6. Eve substitutes E₁ and E₂' },
  { zh: '⑦ Alice 算出 s₁', en: '7. Alice derives s₁' },
  { zh: '⑧ Bob 算出 s₂', en: '8. Bob derives s₂' },
  { zh: '⑨ 结论：两条链的 s 不同', en: '9. Two different s values' },
];

const MITM_DETAILS: readonly L10n[] = [
  {
    zh: 'Eve 同样听得到 p 和 g；这两个数本来就是公开的。',
    en: 'Eve hears p and g as well; both were public to begin with.',
  },
  {
    zh: 'Alice 照常选私钥 a，这一步无法被干扰。',
    en: 'Alice picks her secret a as usual; this step cannot be disturbed.',
  },
  {
    zh: 'Alice 把 A 发出去。Eve 截获 A，先扣在手里，不转发。',
    en: 'Alice sends A. Eve captures it and keeps it, forwarding nothing.',
  },
  {
    zh: 'Bob 照常选私钥 b，同样不受影响。',
    en: 'Bob picks his secret b as usual; he is unaffected too.',
  },
  {
    zh: 'Bob 把 B 发出去。Eve 同样截获 B。',
    en: 'Bob sends B. Eve captures that as well.',
  },
  {
    zh: 'Eve 冒充对方：把 E₁ = g^e₁ 发给 Alice，把 E₂ = g^e₂ 发给 Bob。两边都以为收到了对方的值。',
    en: "Eve impersonates each side: she sends E₁ = g^e₁ to Alice and E₂ = g^e₂ to Bob. Each believes it received the other's value.",
  },
  {
    zh: 'Alice 用 E₁ 算 s₁ = E₁^a；Eve 用自己的 e₁ 算 A^e₁，得到同一把 s₁。',
    en: 'Alice derives s₁ = E₁^a; Eve derives the same s₁ = A^e₁ with her own e₁.',
  },
  {
    zh: 'Bob 用 E₂ 算 s₂ = E₂^b；Eve 用自己的 e₂ 算 B^e₂，得到同一把 s₂。',
    en: 'Bob derives s₂ = E₂^b; Eve derives the same s₂ = B^e₂ with her own e₂.',
  },
  {
    zh: 'Alice 与 Eve 共享 s₁，Eve 与 Bob 共享 s₂：两条链的 s 不同。Eve 在可行时间内仍反推不出 a 或 b，她只是不需要这么做。DH 本身不认证身份，证书才解决这个问题。',
    en: 'Alice shares s₁ with Eve, Eve shares s₂ with Bob: the two chains end on different s. Eve still cannot recover a or b in feasible time — she simply does not need to. DH itself does not authenticate identity; certificates are what solve that.',
  },
];

interface MitmValues {
  E1: bigint;
  E2: bigint;
  s1: bigint;
  s2: bigint;
  aliceS: bigint;
  bobS: bigint;
}

function pickMitmValues(a: bigint, b: bigint): MitmValues {
  const A = modPow(G, a, P);
  const B = modPow(G, b, P);
  const honest = modPow(B, a, P);
  let fallback: MitmValues | null = null;

  for (const e1 of EVE_EXPONENTS) {
    const E1 = modPow(G, e1, P);
    if (e1 === a || E1 === A) continue;
    const s1 = modPow(A, e1, P);

    for (const e2 of EVE_EXPONENTS) {
      if (e2 === b || e2 === e1) continue;
      const E2 = modPow(G, e2, P);
      if (E2 === B || E2 === E1) continue;
      const s2 = modPow(B, e2, P);
      if (s1 === s2) continue;
      if (new Set([E1, E2, s1, s2]).size !== 4) continue;

      const candidate: MitmValues = {
        E1,
        E2,
        s1,
        s2,
        aliceS: modPow(E1, a, P),
        bobS: modPow(E2, b, P),
      };
      // Prefer a pair where neither MITM key equals the honest shared key.
      if (s1 !== honest && s2 !== honest) return candidate;
      fallback ??= candidate;
    }
  }

  if (fallback) return fallback;

  // The exhaustive search above covers every a, b in [2, 20]; this is a seat belt.
  const E1 = modPow(G, 7n, P);
  const E2 = modPow(G, 11n, P);
  return {
    E1,
    E2,
    s1: modPow(A, 7n, P),
    s2: modPow(B, 11n, P),
    aliceS: modPow(E1, a, P),
    bobS: modPow(E2, b, P),
  };
}

function Cell({ label, value, hot }: { label: string; value: string; hot: boolean }) {
  return (
    <div className="relative" aria-current={hot ? 'step' : undefined}>
      <NumberCell label={label} value={value} highlight={hot} />
      {hot ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-2 bottom-2 font-mono text-[12.5px] text-copper"
        >
          ▸
        </span>
      ) : null}
    </div>
  );
}

export default function Demo() {
  const { pick } = useLocale();
  const [a, setA] = useState(6);
  const [b, setB] = useState(15);

  const baseSteps = useMemo(() => dhTrace(P, G, BigInt(a), BigInt(b)), [a, b]);
  const mitmValues = useMemo(() => pickMitmValues(BigInt(a), BigInt(b)), [a, b]);
  const publicA = useMemo(() => modPow(G, BigInt(a), P).toString(), [a]);
  const publicB = useMemo(() => modPow(G, BigInt(b), P).toString(), [b]);

  // The man in the middle is steps 10–11, not a toggle: the narrative in §3.4
  // needs something to point at, and the step order must match the section order.
  const mitmSteps = useMemo<TraceStep[]>(
    () => [
      {
        id: 'ch03-mitm-alice',
        label: { zh: '⑩ Mallory 冒充 Bob，与 Alice 建一条密钥', en: '10. Mallory poses as Bob and keys with Alice' },
        detail: {
          zh: `Mallory 用自己的 e₁ 和 Alice 交换，Alice 算出 s₁ = A^e₁ = ${mitmValues.aliceS}，以为这就是和 Bob 的共享密钥。`,
          en: `Mallory exchanges with Alice using her own e₁; Alice derives s₁ = A^e₁ = ${mitmValues.aliceS} and believes it is the key she shares with Bob.`,
        },
        state: { p: String(P), g: String(G), a: '—', b: '—', A: publicA, B: publicB, s: mitmValues.aliceS.toString() },
        highlight: ['s'],
      },
      {
        id: 'ch03-mitm-bob',
        label: { zh: '⑪ 再冒充 Alice，与 Bob 建另一条', en: '11. Then poses as Alice and keys with Bob' },
        detail: {
          zh: `Mallory 用 e₂ 与 Bob 算出 s₂ = B^e₂ = ${mitmValues.bobS}。s₁ ≠ s₂，她分别解密、再加密转发，两边都以为在直接对话。DH 不认证身份，证书才补上这一环。`,
          en: `Mallory derives s₂ = B^e₂ = ${mitmValues.bobS} with Bob. Since s₁ ≠ s₂ she decrypts and re-encrypts each side, while both believe they talk directly. DH does not authenticate; certificates do.`,
        },
        state: { p: String(P), g: String(G), a: '—', b: '—', A: publicA, B: publicB, s: mitmValues.bobS.toString() },
        highlight: ['s'],
      },
    ],
    [mitmValues, publicA, publicB],
  );

  const steps = useMemo(() => [...baseSteps, ...mitmSteps], [baseSteps, mitmSteps]);
  const playback = useDemoPlayback('ch03', steps.length);

  // The URL step can briefly outrun the trace while a slider changes.
  const index = Math.min(playback.index, steps.length - 1);
  const step = steps[index] ?? steps[steps.length - 1]!;
  const mitm = index >= baseSteps.length;
  const conclusion = index === baseSteps.length - 1;

  const hot = (key: string) => step.highlight?.includes(key) === true;
  const paramsHot = hot('p');

  const labelPair = (mitm ? MITM_LABELS[index] : undefined) ?? step.label;
  const detailPair = (mitm ? MITM_DETAILS[index] : undefined) ?? step.detail;

  const substituted = mitm && index === 5;
  const bothMitmKeys = index >= 7;

  const aliceShared = mitm ? (index >= 6 ? mitmValues.aliceS.toString() : '—') : step.state.s;
  const bobShared = mitm ? (index >= 7 ? mitmValues.bobS.toString() : '—') : step.state.s;
  const eveS1 = index >= 6 ? mitmValues.s1.toString() : '—';
  const eveS2 = index >= 7 ? mitmValues.s2.toString() : '—';

  const aliceSharedHot = mitm ? index === 6 || conclusion : hot('s');
  const bobSharedHot = mitm ? index === 7 || conclusion : hot('s');

  const mitmStatus = bothMitmKeys
    ? pick({
        zh: `已开启：s₁ = ${mitmValues.s1} ≠ s₂ = ${mitmValues.s2}，两条链的 s 不同。DH 本身不认证身份，证书才解决这个问题。`,
        en: `On: s₁ = ${mitmValues.s1} ≠ s₂ = ${mitmValues.s2} — two different s values. DH alone does not authenticate identity; certificates are what fix that.`,
      })
    : pick({
        zh: '已开启：Eve 正分别与 Alice、Bob 握手。DH 本身不认证身份，证书才解决这个问题。',
        en: 'On: Eve is running a handshake with each side. DH alone does not authenticate identity; certificates are what fix that.',
      });

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <RangeControl
          label={pick(TEXT.aliceSecret)}
          value={a}
          min={2}
          max={20}
          onChange={setA}
        />
        <RangeControl label={pick(TEXT.bobSecret)} value={b} min={2} max={20} onChange={setB} />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
        <CompareColumn title={pick(TEXT.publicTitle)} role={pick(TEXT.publicRole)} tone="neutral">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-1">
            <Cell label={pick(TEXT.pLabel)} value={step.state.p} hot={paramsHot} />
            <Cell label={pick(TEXT.gLabel)} value={step.state.g} hot={paramsHot} />
          </div>
          <p className="text-[12.5px] leading-relaxed text-paper-dim">
            {pick(TEXT.modNote)} · {pick(TEXT.markerNote)}
          </p>
        </CompareColumn>

        <CompareColumn title="Alice" role={pick(TEXT.aliceRole)} tone="accent">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-1">
            <Cell label={pick(TEXT.aLabel)} value={step.state.a} hot={hot('a')} />
            <Cell label={pick(TEXT.aPublicLabel)} value={step.state.A} hot={hot('A')} />
            <Cell
              label={pick(mitm ? TEXT.aliceMitmLabel : TEXT.aliceSharedLabel)}
              value={aliceShared}
              hot={aliceSharedHot}
            />
          </div>
        </CompareColumn>

        <CompareColumn title="Bob" role={pick(TEXT.bobRole)} tone="neutral">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-1">
            <Cell label={pick(TEXT.bLabel)} value={step.state.b} hot={hot('b')} />
            <Cell label={pick(TEXT.bPublicLabel)} value={step.state.B} hot={hot('B')} />
            <Cell
              label={pick(mitm ? TEXT.bobMitmLabel : TEXT.bobSharedLabel)}
              value={bobShared}
              hot={bobSharedHot}
            />
          </div>
        </CompareColumn>

        <CompareColumn
          title="Eve"
          role={pick(mitm ? TEXT.eveRoleMitm : TEXT.eveRole)}
          tone="danger"
        >
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-1">
            {mitm ? (
              <>
                <Cell label={pick(TEXT.eveMitmLabel1)} value={eveS1} hot={index === 6 || conclusion} />
                <Cell label={pick(TEXT.eveMitmLabel2)} value={eveS2} hot={index === 7 || conclusion} />
              </>
            ) : (
              <>
                <Cell label={pick(TEXT.eveSeenA)} value={step.state.A} hot={hot('A')} />
                <Cell label={pick(TEXT.eveSeenB)} value={step.state.B} hot={hot('B')} />
              </>
            )}
          </div>

          {mitm ? (
            <>
              <p
                className={cn(
                  'font-mono text-[12.5px] leading-relaxed break-all',
                  substituted ? 'text-copper-soft' : 'text-paper-dim',
                )}
              >
                {index >= 5 ? (
                  <>
                    E₁ = {mitmValues.E1} → Alice
                    <br />
                    E₂ = {mitmValues.E2} → Bob
                  </>
                ) : (
                  <>
                    E₁ = ? → Alice
                    <br />
                    E₂ = ? → Bob
                  </>
                )}
              </p>
              {bothMitmKeys ? <StatusPill tone="bad">{pick(TEXT.sDiffer)}</StatusPill> : null}
            </>
          ) : (
            <>
              <p className="font-mono text-[12.5px] text-paper-dim">{pick(TEXT.eveUnknowns)}</p>
              {conclusion ? <StatusPill tone="bad">{pick(TEXT.noInvert)}</StatusPill> : null}
            </>
          )}
        </CompareColumn>
      </div>

      <StepControls playback={playback} announce={pick(labelPair)} />

      <p className="text-[15.5px] leading-[1.7] text-paper-dim">
        {detailPair ? pick(detailPair) : ''}
      </p>

      {conclusion && !mitm ? (
        <p className="border-l-2 border-copper/60 pl-3 text-sm leading-relaxed text-paper">
          {pick(TEXT.conclusion)}
        </p>
      ) : null}

      <div className="border-t border-white/10 pt-3">
        {mitm ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill tone="bad">{pick(TEXT.mitmTitle)}</StatusPill>
              <span className="font-mono text-[12.5px] text-copper-soft">{pick(TEXT.sDiffer)}</span>
            </div>
            <p className="mt-1 text-[15.5px] leading-[1.7] text-paper-dim">{mitmStatus}</p>
          </>
        ) : null}
      </div>
    </div>
  );
}
