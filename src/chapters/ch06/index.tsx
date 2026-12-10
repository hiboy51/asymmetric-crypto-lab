import { useMemo, useState } from 'react';
import { useLocale } from '../../i18n';
import { useDemoPlayback } from '../../lib/demo';
import { cn } from '../../lib/cn';
import type { L10n } from '../../lib/types';
import { Button } from '../../components/ui/Button';
import { Callout } from '../../components/ui/Callout';
import { CompareColumn } from '../../components/ui/NumberBoard';
import { Formula } from '../../components/ui/Formula';
import { RangeControl } from '../../components/ui/RangeControl';
import { StatusPill, type StatusTone } from '../../components/ui/StatusPill';
import { StepControls } from '../../components/ui/StepControls';

/* ------------------------------------------------------------------ copy -- */

interface StepCopy {
  title: L10n;
  detail: L10n;
}

const STEPS: StepCopy[] = [
  {
    title: { zh: '安全强度不是位数', en: 'Strength is not key length' },
    detail: {
      zh: '同一张表里，RSA-2048 约 112 bit，P-256 约 128 bit，AES-128 恰好 128 bit。位数只能在同一类算法内部比较，跨算法比位数会得出错误结论。数字取自 NIST SP 800-57。',
      en: 'In the same table, RSA-2048 is about 112 bits, P-256 about 128, and AES-128 exactly 128. Key lengths only compare within one algorithm family; comparing lengths across families misleads. Figures from NIST SP 800-57.',
    },
  },
  {
    title: { zh: 'RSA 位数与分解成本', en: 'RSA key size vs. attack cost' },
    detail: {
      zh: '拖动位数看两条条形：安全强度增长得慢，分解时间的量级却呈指数变化。112 bit 与 128 bit 只差 16 bit，成本却差好几个数量级——这就是「位数不等于强度」的具体含义。',
      en: 'Slide the key size and watch two bars: strength grows slowly while the order of magnitude of factoring time explodes. 112 and 128 bits differ by 16 bits but by orders of magnitude in cost. That is what “length is not strength” means in practice.',
    },
  },
  {
    title: { zh: 'Shor：三条路一起断', en: 'Shor: all three roads end' },
    detail: {
      zh: 'Shor（1994）把大整数分解和离散对数归约成同一个动作：找周期。有了 a^r ≡ 1 (mod N) 的 r，一次 gcd 就得到 N 的因子；ECC 与 DH 同理——换更长的密钥没用，只能换难题。',
      en: 'Shor (1994) reduces factoring and discrete logs to one move: find a period. From r with a^r ≡ 1 (mod N), one gcd yields a factor of N; ECC and DH follow — longer keys do not help, only a different hard problem does.',
    },
  },
  {
    title: { zh: 'Grover：强度减半', en: 'Grover: strength halved' },
    detail: {
      zh: 'Grover 把无结构搜索从 2^n 降到约 2^(n/2)：AES-128 只剩 64 bit 有效强度，而 AES-256 回到 128 bit。对称加密不用换算法，把密钥加倍即可——这是整场迁移里最省事的一步。',
      en: 'Grover cuts unstructured search from 2^n to about 2^(n/2): AES-128 keeps only 64 bits of strength, while AES-256 is back at 128. No new cipher is needed, just a doubled key — the cheapest step of the whole migration.',
    },
  },
  {
    title: { zh: '2024-08：标准已定稿', en: 'August 2024: standards are final' },
    detail: {
      zh: 'NIST 在 2024 年 8 月定稿 FIPS 203（ML-KEM）、204（ML-DSA）、205（SLH-DSA）。它们不再依赖分解或离散对数，主要建立在格与哈希上。部署方式是混合：新算法与现有曲线一起跑。',
      en: 'In August 2024 NIST finalised FIPS 203 (ML-KEM), 204 (ML-DSA) and 205 (SLH-DSA). They rest on lattices and hashes instead of factoring or discrete logs. Deployment is hybrid: the new algorithm runs alongside the existing curve.',
    },
  },
  {
    title: { zh: '现在能做的三件事', en: 'Three things to do now' },
    detail: {
      zh: '迁移的截止时间不是量子计算机出现的那天，而是「今天录下的流量将来会被解开」的那天。先存后解让数据从发送那一刻起就在倒计时。',
      en: 'The deadline is not the day a quantum computer arrives; it is the day traffic recorded today becomes readable. Harvest now, decrypt later starts the clock the moment data is sent.',
    },
  },
];

const SOURCE_NOTE: L10n = {
  zh: '安全强度数字来源：NIST SP 800-57 Part 1 Rev. 5；PQC 标准为 NIST FIPS 203/204/205（2024-08）。正文引用，不设外链。',
  en: 'Security-strength figures: NIST SP 800-57 Part 1 Rev. 5; PQC standards: NIST FIPS 203/204/205 (Aug 2024). Cited in text, no external links.',
};

/* ------------------------------------------------------------- step 1 data */

interface StrengthRow {
  id: string;
  family: string;
  params: L10n;
  strength: string;
  /** Numeric strength used for the pass/fail tone. */
  bits: number;
  note: L10n;
}

const STRENGTH_ROWS: StrengthRow[] = [
  {
    id: 'rsa2048',
    family: 'RSA-2048',
    params: { zh: '2048 位模数', en: '2048-bit modulus' },
    strength: '≈ 112 bit',
    bits: 112,
    note: {
      zh: '2048 位的数字只有 112 bit 强度。NIST 认为 112 bit 可用到 2030 年，2031 年起最低要求是 128 bit。',
      en: 'A 2048-bit number carries only 112 bits of strength. NIST accepts 112 bits through 2030; from 2031 the floor is 128.',
    },
  },
  {
    id: 'rsa3072',
    family: 'RSA-3072',
    params: { zh: '3072 位模数', en: '3072-bit modulus' },
    strength: '≈ 128 bit',
    bits: 128,
    note: {
      zh: '128 bit，满足 2031 年后的最低要求；代价是密钥、签名和运算都更大更慢。',
      en: '128 bits, enough for the post-2031 floor — at the cost of larger keys, signatures and slower operations.',
    },
  },
  {
    id: 'p256',
    family: 'P-256',
    params: { zh: '256 位曲线', en: '256-bit curve' },
    strength: '≈ 128 bit',
    bits: 128,
    note: {
      zh: '128 bit，私钥只有 32 字节。经典攻击下很划算，但它的离散对数同样会被 Shor 解掉。',
      en: '128 bits from a 32-byte private key. Efficient against classical attacks, yet Shor breaks its discrete log too.',
    },
  },
  {
    id: 'aes128',
    family: 'AES-128',
    params: { zh: '128 位密钥', en: '128-bit key' },
    strength: '= 128 bit',
    bits: 128,
    note: {
      zh: '128 bit 对称强度，没有「位数虚高」的问题；但 Grover 会把它减半到 64 bit，所以应换成 AES-256。',
      en: 'A full 128 bits of symmetric strength — no inflated length here. Grover halves it to 64, which is why AES-256 is the migration.',
    },
  },
];

/* ------------------------------------------------------------- step 2 data */

const RSA_STRENGTH: Record<number, number> = {
  1024: 80,
  2048: 112,
  3072: 128,
  4096: 140,
};

const RSA_NOTES: Record<number, L10n> = {
  1024: {
    zh: 'NIST SP 800-57 把 1024 位 RSA 定为 80 bit，早已不在可接受范围内。',
    en: 'NIST SP 800-57 puts RSA-1024 at 80 bits, long outside what is acceptable.',
  },
  2048: {
    zh: 'NIST SP 800-57：112 bit 可用到 2030 年，2031 年起最低 128 bit。',
    en: 'NIST SP 800-57: 112 bits is acceptable through 2030; 128 bits becomes the floor in 2031.',
  },
  3072: {
    zh: 'NIST SP 800-57：128 bit，满足 2031 年后的最低要求。',
    en: 'NIST SP 800-57: 128 bits, meeting the post-2031 floor.',
  },
  4096: {
    zh: '4096 位不在 NIST SP 800-57 表 2 中；≈140 bit 是常见外推，不代表 NIST 的正式条目。',
    en: 'RSA-4096 is not in NIST SP 800-57 Table 2; ≈140 bits is a common extrapolation, not a NIST entry.',
  },
};

const OPS_PER_SECOND = 1e9;
const SECONDS_PER_YEAR = 31_557_600;

function yearsForStrength(bits: number): number {
  return 2 ** bits / OPS_PER_SECOND / SECONDS_PER_YEAR;
}

/* --------------------------------------------------------- number helpers -- */

const SUPERSCRIPT_DIGITS = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];

function powerOfTen(exponent: number): string {
  return `10${String(exponent)
    .split('')
    .map((digit) => SUPERSCRIPT_DIGITS[Number(digit)])
    .join('')}`;
}

/** 1.6 × 10¹⁷ — mantissa plus a readable power of ten, never a raw exponent. */
function formatYears(years: number): string {
  const exponent = Math.floor(Math.log10(years));
  const mantissa = years / 10 ** exponent;
  return `${mantissa.toFixed(1)} × ${powerOfTen(exponent)}`;
}

/* ------------------------------------------------------------- step 3 data */

const SHOR_TARGETS = [
  {
    id: 'rsa',
    title: 'RSA',
    role: { zh: 'N = p·q，难在分解', en: 'N = p·q, hard to factor' },
  },
  {
    id: 'ecc',
    title: 'ECC',
    role: { zh: 'Q = d·G，难在曲线离散对数', en: 'Q = d·G, hard curve discrete log' },
  },
  {
    id: 'dh',
    title: 'DH',
    role: { zh: 'A = g^a，难在有限域离散对数', en: 'A = g^a, hard finite-field discrete log' },
  },
];

/* ------------------------------------------------------------- step 4 data */

const AES_OPTIONS = [128, 192, 256] as const;

/* ------------------------------------------------------------- step 5 data */

const PQC_STANDARDS = [
  {
    id: 'ml-kem',
    fips: 'FIPS 203',
    name: 'ML-KEM',
    role: { zh: '密钥封装，接替 ECDH', en: 'Key encapsulation; replaces ECDH' },
  },
  {
    id: 'ml-dsa',
    fips: 'FIPS 204',
    name: 'ML-DSA',
    role: { zh: '数字签名，基于格', en: 'Signatures, lattice-based' },
  },
  {
    id: 'slh-dsa',
    fips: 'FIPS 205',
    name: 'SLH-DSA',
    role: { zh: '数字签名，只依赖哈希', en: 'Signatures, hashes only' },
  },
];

/* ------------------------------------------------------------- step 6 data */

const ACTIONS = [
  {
    id: 'tls',
    title: { zh: '升级 TLS', en: 'Upgrade TLS' },
    body: {
      zh: '用 TLS 1.3 和受支持的密码套件，淘汰 TLS 1.0/1.1 与过时的曲线。',
      en: 'Use TLS 1.3 and supported cipher suites; retire TLS 1.0/1.1 and outdated curves.',
    },
  },
  {
    id: 'hybrid',
    title: { zh: '启用混合密钥交换', en: 'Turn on hybrid key exchange' },
    body: {
      zh: '浏览器与 CDN 已在用 X25519 + ML-KEM-768，确认你的服务端是否跟上。',
      en: 'Browsers and CDNs already run X25519 + ML-KEM-768. Check whether your servers keep up.',
    },
  },
  {
    id: 'no-roll',
    title: { zh: '不要自造加密', en: 'Do not roll your own' },
    body: {
      zh: '用经过审计的库与标准参数；填充、随机数与常量时间实现交给维护了多年的人。',
      en: 'Use audited libraries and standard parameters; leave padding, randomness and constant-time code to people who maintain them.',
    },
  },
];

/* --------------------------------------------------------------- controls -- */

interface BarProps {
  label: string;
  valueText: string;
  percent: number;
  tone?: 'copper' | 'cyan';
  note?: string;
}

/** Plain div widths on purpose: no canvas, no SVG, readable at any zoom. */
function Bar({ label, valueText, percent, tone = 'copper', note }: BarProps) {
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <p className="font-mono text-[12px] tracking-[0.16em] text-paper-dim uppercase">{label}</p>
        <p className="font-mono text-xs text-paper tabular-nums">{valueText}</p>
      </div>
      <div
        role="img"
        aria-label={`${label}: ${valueText}`}
        className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10"
      >
        <div
          className={cn(
            'h-full rounded-full transition-colors duration-200 motion-reduce:transition-none',
            tone === 'cyan' ? 'bg-cyan' : 'bg-copper',
          )}
          style={{ width: `${Math.min(100, Math.max(percent, 2))}%` }}
        />
      </div>
      {note ? <p className="mt-1 text-[12.5px] leading-snug text-paper-dim">{note}</p> : null}
    </div>
  );
}

/* ------------------------------------------------------------------- demo -- */

export default function Demo() {
  const { locale, pick } = useLocale();
  const playback = useDemoPlayback('ch06', STEPS.length);

  const [selectedRow, setSelectedRow] = useState(0);
  const [rsaBits, setRsaBits] = useState(2048);
  const [aesBits, setAesBits] = useState<number>(128);

  const step = STEPS[playback.index] ?? STEPS[0]!;
  const row = STRENGTH_ROWS[selectedRow] ?? STRENGTH_ROWS[0]!;

  const estimate = useMemo(() => {
    const strength = RSA_STRENGTH[rsaBits] ?? 112;
    const years = yearsForStrength(strength);
    return { strength, years, logYears: Math.log10(years) };
  }, [rsaBits]);

  const verdictTone: StatusTone = estimate.strength >= 128 ? 'ok' : 'bad';
  const verdictText = pick(
    estimate.strength >= 128
      ? { zh: `${estimate.strength} bit：达到 128 bit 门槛`, en: `${estimate.strength} bits: meets the 128-bit floor` }
      : { zh: `${estimate.strength} bit：低于 128 bit 门槛`, en: `${estimate.strength} bits: below the 128-bit floor` },
  );

  const aesEffective = aesBits / 2;
  const aesTone: StatusTone = aesEffective >= 128 ? 'ok' : 'bad';
  const yearUnit = pick({ zh: '年', en: 'years' });

  return (
    <div className="space-y-4">
      {/* ---------------------------------------------------------- step 1 */}
      {playback.index === 0 ? (
        <div className="space-y-3">
          <div className="rounded-lg border border-white/10 bg-ink-900/40 p-2 sm:p-3">
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">
                {pick({
                  zh: '安全强度对照表，数字取自 NIST SP 800-57',
                  en: 'Security strength comparison, figures from NIST SP 800-57',
                })}
              </caption>
              <thead>
                <tr className="font-mono text-[12px] tracking-[0.14em] text-paper-dim uppercase">
                  <th scope="col" className="px-1.5 py-1.5 font-normal sm:px-2">
                    {pick({ zh: '算法', en: 'Algorithm' })}
                  </th>
                  <th scope="col" className="hidden px-1.5 py-1.5 font-normal sm:table-cell sm:px-2">
                    {pick({ zh: '参数', en: 'Parameters' })}
                  </th>
                  <th scope="col" className="px-1.5 py-1.5 font-normal whitespace-nowrap sm:px-2">
                    {pick({ zh: '安全强度', en: 'Strength' })}
                  </th>
                  <th scope="col" className="px-1.5 py-1.5 text-right font-normal sm:px-2">
                    {pick({ zh: '选择', en: 'Select' })}
                  </th>
                </tr>
              </thead>
              <tbody>
                {STRENGTH_ROWS.map((item, index) => {
                  const isSelected = index === selectedRow;
                  return (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedRow(index)}
                      className={cn(
                        'cursor-pointer border-t border-white/10 transition-colors motion-reduce:transition-none',
                        isSelected ? 'bg-copper/10' : 'hover:bg-white/5',
                      )}
                    >
                      <th
                        scope="row"
                        className={cn(
                          'px-1.5 py-2 font-mono text-[12.5px] font-normal sm:px-2 sm:text-xs',
                          isSelected ? 'text-copper-soft' : 'text-paper',
                        )}
                      >
                        {item.family}
                      </th>
                      <td className="hidden px-1.5 py-2 text-[12.5px] text-paper-dim sm:table-cell sm:px-2 sm:text-xs">
                        {pick(item.params)}
                      </td>
                      <td className="px-1.5 py-2 font-mono text-[12.5px] whitespace-nowrap text-paper tabular-nums sm:px-2 sm:text-xs">
                        {item.strength}
                      </td>
                      <td className="px-1.5 py-2 text-right sm:px-2">
                        <button
                          type="button"
                          aria-pressed={isSelected}
                          aria-label={`${item.family} · ${
                            isSelected ? pick({ zh: '已选', en: 'Selected' }) : pick({ zh: '选择', en: 'Select' })
                          }`}
                          onClick={() => setSelectedRow(index)}
                          className={cn(
                            'rounded-md border px-2 py-1 font-mono text-[12px] tracking-wider uppercase transition-colors motion-reduce:transition-none',
                            isSelected
                              ? 'border-copper/70 bg-copper/10 text-copper-soft'
                              : 'border-white/15 text-paper-dim hover:border-copper/50 hover:text-paper',
                          )}
                        >
                          {isSelected ? pick({ zh: '已选', en: 'Selected' }) : pick({ zh: '选择', en: 'Select' })}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="rounded-lg border border-white/10 bg-ink-900/40 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[12.5px] tracking-[0.16em] text-paper uppercase">
                {pick({ zh: '已选', en: 'Selected' })} · {row.family}
              </p>
              <StatusPill tone={row.bits >= 128 ? 'ok' : 'bad'}>{row.strength}</StatusPill>
            </div>
            <p className="mt-2 text-[15.5px] leading-[1.7] text-paper-dim">{pick(row.note)}</p>
          </div>
        </div>
      ) : null}

      {/* ---------------------------------------------------------- step 2 */}
      {playback.index === 1 ? (
        <div className="space-y-4">
          <RangeControl
            label={pick({ zh: 'RSA 密钥位数', en: 'RSA key size' })}
            value={rsaBits}
            min={1024}
            max={4096}
            step={1024}
            onChange={setRsaBits}
            formatValue={(value) => `${value} bit`}
            hint={pick({
              zh: '1024 / 2048 / 3072 / 4096；方向键可微调',
              en: '1024 / 2048 / 3072 / 4096; arrow keys adjust',
            })}
          />

          <div className="space-y-3">
            <Bar
              label={pick({ zh: '估算安全强度', en: 'Estimated security strength' })}
              valueText={`${estimate.strength} bit`}
              percent={(estimate.strength / 160) * 100}
              tone="cyan"
              note={pick(RSA_NOTES[rsaBits] ?? RSA_NOTES[2048]!)}
            />
            <Bar
              label={pick({ zh: '分解所需时间量级', en: 'Factoring time, order of magnitude' })}
              valueText={`≈ ${formatYears(estimate.years)} ${yearUnit}`}
              percent={(estimate.logYears / 27) * 100}
              note={pick({
                zh: '教学估算：按 2^s 次运算、每秒 10^9 次折算，单机推算；集群只缩小常数，不改变指数形状。强度 s 取自 NIST SP 800-57。',
                en: 'Teaching estimate: 2^s operations at 10^9 ops/s on one machine; clusters shrink constants, not the exponential. Strength s comes from NIST SP 800-57.',
              })}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <StatusPill tone={verdictTone}>{verdictText}</StatusPill>
            <p className="text-xs leading-relaxed text-paper-dim">
              {pick({
                zh: '但 Shor 面前 RSA 没有「安全位数」可言：位数只改变经典攻击的成本（见第 3 步）。',
                en: 'Against Shor, RSA has no “safe bit count”: key size only changes classical attack cost (see step 3).',
              })}
            </p>
          </div>
        </div>
      ) : null}

      {/* ---------------------------------------------------------- step 3 */}
      {playback.index === 2 ? (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {SHOR_TARGETS.map((target) => (
              <CompareColumn key={target.id} title={target.title} role={pick(target.role)} tone="danger">
                <StatusPill tone="bad">
                  {pick({ zh: 'Shor 可解', en: 'Shor solves it' })}
                </StatusPill>
              </CompareColumn>
            ))}
          </div>

          <div className="rounded-lg border border-white/10 bg-ink-900/40 px-4 py-3">
            <Formula
              tex={
                '\\begin{aligned} a^{r} &\\equiv 1 \\pmod{N} \\\\ \\gcd(a^{r/2}-1,\\,N) &= p \\end{aligned}'
              }
              block
              className="block overflow-x-auto"
            />
          </div>

          <p className="text-xs leading-relaxed text-paper-dim">
            {pick({
              zh: '三条路的「群」不同，找周期这一步是共用的。因此没有「把 RSA 加长就能扛住」这种选项。',
              en: 'The three roads use different groups, but the period-finding step is shared. That is why “just make RSA longer” is not an option.',
            })}
          </p>
        </div>
      ) : null}

      {/* ---------------------------------------------------------- step 4 */}
      {playback.index === 3 ? (
        <div className="space-y-4">
          <div
            role="group"
            aria-label={pick({ zh: '对称密钥长度', en: 'Symmetric key size' })}
            className="flex flex-wrap gap-2"
          >
            {AES_OPTIONS.map((bits) => (
              <Button
                key={bits}
                variant={aesBits === bits ? 'primary' : 'ghost'}
                aria-pressed={aesBits === bits}
                onClick={() => setAesBits(bits)}
              >
                AES-{bits}
              </Button>
            ))}
          </div>

          <div className="space-y-3">
            <Bar
              label={pick({ zh: '经典暴力搜索', en: 'Classical brute force' })}
              valueText={`2^${aesBits}`}
              percent={(aesBits / 256) * 100}
              tone="cyan"
              note={pick({ zh: `需要约 2^${aesBits} 次尝试`, en: `about 2^${aesBits} trials` })}
            />
            <Bar
              label={pick({ zh: 'Grover 搜索', en: 'Grover search' })}
              valueText={`2^${aesEffective}`}
              percent={(aesEffective / 256) * 100}
              note={pick({
                zh: '减半是保守上界：Grover 需要长时间保持相干，实际门槛更高。',
                en: 'Halving is a conservative bound: Grover needs long coherence, so the real bar is higher.',
              })}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <StatusPill tone={aesTone}>
              {pick({
                zh: `${aesEffective} bit 有效强度`,
                en: `${aesEffective} bits effective`,
              })}
            </StatusPill>
            <p className="text-xs leading-relaxed text-paper-dim">
              {aesEffective >= 128
                ? pick({
                    zh: '密钥加倍补回了 Grover 砍掉的那一半，AES-256 是推荐值。',
                    en: 'Doubling the key restores what Grover removed; AES-256 is the recommended choice.',
                  })
                : pick({
                    zh: '低于 128 bit 门槛；把密钥翻倍到 AES-256 就能补回。',
                    en: 'Below the 128-bit floor; doubling the key to AES-256 restores it.',
                  })}
            </p>
          </div>
        </div>
      ) : null}

      {/* ---------------------------------------------------------- step 5 */}
      {playback.index === 4 ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[12px] tracking-[0.14em] uppercase">
            <span className="text-copper">2024-08</span>
            <span className="text-paper">{pick({ zh: '三份标准定稿', en: 'standards final' })}</span>
            <span className="h-px min-w-3 flex-1 bg-white/15" aria-hidden="true" />
            <span className="text-paper">{pick({ zh: '现在', en: 'now' })}</span>
            <span className="text-copper">{pick({ zh: '混合部署', en: 'hybrid rollout' })}</span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {PQC_STANDARDS.map((item) => (
              <div key={item.id} className="rounded-lg border border-white/10 bg-ink-900/40 p-3">
                <p className="font-mono text-[12px] tracking-[0.16em] text-copper uppercase">{item.fips}</p>
                <p className="mt-1 font-mono text-sm text-paper">{item.name}</p>
                <p className="mt-1 text-xs leading-snug text-paper-dim">{pick(item.role)}</p>
              </div>
            ))}
          </div>

          <div
            role="group"
            aria-label={pick({
              zh: '混合密钥交换：X25519 与 ML-KEM-768 的输出经 HKDF 派生会话密钥',
              en: 'Hybrid key exchange: X25519 and ML-KEM-768 outputs derive the session key through HKDF',
            })}
            className="rounded-lg border border-white/10 bg-ink-900/40 p-3"
          >
            <p className="font-mono text-[12px] tracking-[0.16em] text-paper-dim uppercase">
              {pick({ zh: '混合密钥交换', en: 'Hybrid key exchange' })}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5 font-mono text-[12.5px]">
              <span className="rounded border border-cyan/40 bg-cyan/5 px-2 py-1 text-cyan">X25519</span>
              <span className="text-paper-dim" aria-hidden="true">
                +
              </span>
              <span className="rounded border border-cyan/40 bg-cyan/5 px-2 py-1 text-cyan">ML-KEM-768</span>
              <span className="text-paper-dim" aria-hidden="true">
                →
              </span>
              <span className="rounded border border-white/15 px-2 py-1 text-paper">HKDF-SHA256</span>
              <span className="text-paper-dim" aria-hidden="true">
                →
              </span>
              <span className="rounded border border-copper/70 bg-copper/10 px-2 py-1 text-copper-soft">
                {pick({ zh: '会话密钥', en: 'session key' })}
              </span>
            </div>
            <p className="mt-2 text-[12.5px] leading-snug text-paper-dim">
              {pick({
                zh: '两半都破才算破：只要有一条曲线撑住，连接就仍然安全。',
                en: 'An attacker must break both halves; as long as one curve holds, the connection holds.',
              })}
            </p>
          </div>
        </div>
      ) : null}

      {/* ---------------------------------------------------------- step 6 */}
      {playback.index === 5 ? (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {ACTIONS.map((action, index) => (
              <div key={action.id} className="rounded-lg border border-white/10 bg-ink-900/40 p-3">
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-xs text-copper tabular-nums">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <p className="text-sm text-paper">{pick(action.title)}</p>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-paper-dim">{pick(action.body)}</p>
              </div>
            ))}
          </div>

          <Callout tone="warn" title={pick({ zh: '边界', en: 'The boundary' })}>
            {pick({
              zh: '本站所有数字都是教具，用来解释原理，不用于保护真实数据。真实系统里，一个错误的随机数就能让上面所有数学白费。',
              en: 'Every number here is a teaching aid, not an implementation for real data. In production, one weak random number undoes all the maths above.',
            })}
          </Callout>
        </div>
      ) : null}

      <StepControls playback={playback} announce={step.title[locale]} />

      <p className="text-[15.5px] leading-[1.7] text-paper-dim">{step.detail[locale]}</p>

      <p className="font-mono text-[12px] leading-relaxed text-paper-dim">{pick(SOURCE_NOTE)}</p>
    </div>
  );
}
