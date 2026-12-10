import { useMemo, useState } from 'react';
import { useLocale } from '../../i18n';
import { useDemoPlayback } from '../../lib/demo';
import type { TraceStep } from '../../lib/types';
import { modPow } from '../../lib/crypto/mod';
import { modPowTrace } from '../../lib/crypto/trace';
import { groupDigits } from '../../lib/format';
import { BitStrip, NumberBoard } from '../../components/ui/NumberBoard';
import { Callout } from '../../components/ui/Callout';
import { Formula } from '../../components/ui/Formula';
import { RangeControl } from '../../components/ui/RangeControl';
import { StatusPill } from '../../components/ui/StatusPill';
import { StepControls } from '../../components/ui/StepControls';

const DEFAULT_BASE = 5;
const DEFAULT_EXP = 6;
const DEFAULT_MOD = 23;

/** One hour-hand tick per residue, 0 at the top, running clockwise. */
function polar(radius: number, index: number, modulus: number): { x: number; y: number } {
  const angle = (index / modulus) * Math.PI * 2 - Math.PI / 2;
  return { x: 100 + radius * Math.cos(angle), y: 100 + radius * Math.sin(angle) };
}

function round(value: number): string {
  return value.toFixed(2);
}

interface ClockProps {
  modulus: number;
  value: number;
  label: string;
}

/**
 * The dial the whole chapter is about: `modulus` marks on the rim, a hand that
 * points at the current accumulator, and a faint sweep showing how far round
 * the walk has travelled.
 */
function Clock({ modulus, value, label }: ClockProps) {
  const labelStep = modulus <= 12 ? 1 : modulus <= 24 ? 2 : 5;
  const arcRadius = 64;
  const arcStart = polar(arcRadius, 0, modulus);
  const arcEnd = polar(arcRadius, value, modulus);
  const arc =
    value === 0
      ? null
      : `M 100 100 L ${round(arcStart.x)} ${round(arcStart.y)} A ${arcRadius} ${arcRadius} 0 ${
          value / modulus > 0.5 ? 1 : 0
        } 1 ${round(arcEnd.x)} ${round(arcEnd.y)} Z`;

  const handStart = polar(34, value, modulus);
  const handEnd = polar(68, value, modulus);

  return (
    <svg
      viewBox="0 0 200 200"
      role="img"
      aria-label={label}
      className="mx-auto h-[180px] w-[180px] sm:h-[220px] sm:w-[220px]"
    >
      <circle cx="100" cy="100" r="82" className="fill-ink-950 stroke-white/15" strokeWidth="1" />
      {arc ? <path d={arc} className="fill-copper/10" /> : null}

      {Array.from({ length: modulus }, (_, tick) => {
        const inner = polar(70, tick, modulus);
        const outer = polar(76, tick, modulus);
        const current = tick === value;
        return (
          <line
            key={`tick-${tick}`}
            x1={round(inner.x)}
            y1={round(inner.y)}
            x2={round(outer.x)}
            y2={round(outer.y)}
            className={current ? 'stroke-copper' : 'stroke-white/15'}
            strokeWidth={current ? 2.5 : 1}
          />
        );
      })}

      {Array.from({ length: modulus }, (_, tick) => {
        if (tick % labelStep !== 0) return null;
        const spot = polar(91, tick, modulus);
        const current = tick === value;
        return (
          <text
            key={`mark-${tick}`}
            x={round(spot.x)}
            y={round(spot.y)}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="8"
            className={current ? 'fill-copper font-mono' : 'fill-paper-dim font-mono'}
          >
            {tick}
          </text>
        );
      })}

      <line
        x1={round(handStart.x)}
        y1={round(handStart.y)}
        x2={round(handEnd.x)}
        y2={round(handEnd.y)}
        className="stroke-copper"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx={round(handEnd.x)} cy={round(handEnd.y)} r="3.5" className="fill-copper" />

      <text x="100" y="95" textAnchor="middle" fontSize="26" className="fill-paper font-mono tabular-nums">
        {value}
      </text>
      <text x="100" y="113" textAnchor="middle" fontSize="10" letterSpacing="1.4" className="fill-paper-dim font-mono">
        MOD {modulus}
      </text>
    </svg>
  );
}

/**
 * The deliberately dumb backwards direction: try every exponent in turn.
 * Returns how many tries it took, or `null` if the value never appears.
 */
function bruteForceExponent(base: number, exp: number, modulus: number): { attempts: number; foundAt: number | null } {
  const m = BigInt(modulus);
  const target = modPow(BigInt(base), BigInt(exp), m);
  let acc = 1n % m;

  for (let candidate = 1; candidate <= modulus; candidate += 1) {
    acc = (acc * BigInt(base)) % m;
    if (acc === target) return { attempts: candidate, foundAt: candidate };
  }

  return { attempts: modulus, foundAt: null };
}

export default function Demo() {
  const { locale, pick } = useLocale();
  const [base, setBase] = useState(DEFAULT_BASE);
  const [exp, setExp] = useState(DEFAULT_EXP);
  const [modulus, setModulus] = useState(DEFAULT_MOD);

  const finalResult = useMemo(
    () => modPow(BigInt(base), BigInt(exp), BigInt(modulus)).toString(10),
    [base, exp, modulus],
  );

  const trace = useMemo(() => modPowTrace(BigInt(base), BigInt(exp), BigInt(modulus)), [base, exp, modulus]);
  const reversal = useMemo(() => bruteForceExponent(base, exp, modulus), [base, exp, modulus]);

  // Backwards is a step in its own right: "hard to reverse" is the point of the
  // chapter, not a side button the reader may never press.
  const reverseStep = useMemo<TraceStep>(
    () => ({
      id: 'ch02-reverse',
      label: { zh: '反向：只能逐个试', en: 'Backwards: guess one by one' },
      detail: {
        zh: `把指数盖住，只留 ${base}^? mod ${modulus} = ${finalResult}。从 x = 1 逐个试，第 ${reversal.attempts} 次${reversal.foundAt === null ? '也没有命中' : `命中 x = ${reversal.foundAt}`}。表盘只有 ${modulus} 个刻度，试完只是一瞬间。`,
        en: `Hide the exponent and keep ${base}^? mod ${modulus} = ${finalResult}. Try x = 1, 2, 3… in order; attempt ${reversal.attempts} ${reversal.foundAt === null ? 'still misses' : `hits x = ${reversal.foundAt}`}. A dial with only ${modulus} marks takes no time at all.`,
      },
      state: {
        base: String(base),
        exp: String(exp),
        mod: String(modulus),
        acc: finalResult,
        result: finalResult,
        attempts: String(reversal.attempts),
        foundAt: reversal.foundAt === null ? '—' : String(reversal.foundAt),
      },
      highlight: ['result'],
    }),
    [base, exp, modulus, finalResult, reversal],
  );

  const steps = useMemo(() => [...trace, reverseStep], [trace, reverseStep]);
  const playback = useDemoPlayback('ch02', steps.length);

  // A shorter trace (after moving a slider) can leave the URL step past the end
  // for one render, before the playback hook clamps it.
  const safeIndex = Math.min(playback.index, steps.length - 1);
  const step = steps[safeIndex] ?? steps[steps.length - 1]!;

  const bits = exp.toString(2);
  const isReverseStep = safeIndex >= trace.length;
  const isResultStep = safeIndex >= bits.length;
  // After k bits of a most-significant-bit-first walk, the accumulator is
  // base raised to the value of those k bits — so the formula tracks progress.
  const stageExponent = isResultStep ? exp : Number.parseInt(bits.slice(0, safeIndex + 1), 2);

  const acc = step.state.acc ?? '—';
  const parsedAcc = Number.parseInt(acc, 10);
  const pointer = Number.isFinite(parsedAcc) ? parsedAcc % modulus : 0;
  const tex = `${base}^{${stageExponent}} \\bmod ${modulus} = ${acc}`;

  const items = [
    { key: 'base', label: pick({ zh: '底数 base', en: 'base' }), value: groupDigits(step.state.base ?? '—') },
    { key: 'exp', label: pick({ zh: '指数 exp', en: 'exponent' }), value: groupDigits(step.state.exp ?? '—') },
    { key: 'mod', label: pick({ zh: '表盘 mod', en: 'modulus' }), value: groupDigits(step.state.mod ?? '—') },
    {
      key: 'square',
      label: pick({ zh: '平方 square', en: 'square' }),
      value: groupDigits(step.state.square ?? '—'),
      highlight: step.highlight?.includes('square'),
    },
    {
      key: 'acc',
      label: pick({ zh: '累计值', en: 'running value' }),
      value: groupDigits(acc),
      highlight: step.highlight?.includes('acc'),
    },
    {
      key: 'result',
      label: pick({ zh: '结果', en: 'result' }),
      value: groupDigits(step.state.result ?? '—'),
      highlight: step.highlight?.includes('result'),
    },
  ];

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <RangeControl
          label={pick({ zh: '底数 base', en: 'base' })}
          value={base}
          min={2}
          max={12}
          onChange={setBase}
        />
        <RangeControl
          label={pick({ zh: '指数 exp', en: 'exponent' })}
          value={exp}
          min={2}
          max={15}
          onChange={setExp}
        />
        <RangeControl
          label={pick({ zh: '表盘 mod', en: 'modulus' })}
          value={modulus}
          min={7}
          max={31}
          onChange={setModulus}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-[220px_minmax(0,1fr)] sm:items-center">
        <Clock
          modulus={modulus}
          value={pointer}
          label={pick({
            zh: `模 ${modulus} 的时钟，共 ${modulus} 个刻度，指针指向 ${pointer}，当前累计值 ${acc}`,
            en: `Clock modulo ${modulus} with ${modulus} marks; the hand points at ${pointer}, the running value ${acc}`,
          })}
        />

        <div className="min-w-0 space-y-3">
          <div className="rounded-md border border-white/10 bg-ink-900/60 px-3 py-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <p className="shrink-0 font-mono text-[12px] tracking-[0.16em] text-paper-dim uppercase">
                {pick({ zh: '逐步结果 · 指数 = 已读的位', en: 'running result · exponent = bits read' })}
              </p>
              <div className="min-w-0 overflow-x-auto">
                <Formula tex={tex} />
              </div>
            </div>
          </div>

          <BitStrip
            bits={bits}
            activeIndex={isResultStep ? undefined : safeIndex}
            label={pick({ zh: `指数 ${exp} 的二进制`, en: `exponent ${exp} in binary` })}
          />

          <NumberBoard items={items} columns={3} />
        </div>
      </div>

      <StepControls playback={playback} announce={step.label[locale]} />

      <div className="space-y-1">
        <p className="flex flex-wrap items-baseline gap-2">
          <span className="rounded border border-white/15 px-1.5 py-0.5 font-mono text-[12.5px] text-copper-soft tabular-nums">
            acc = {groupDigits(acc)}
          </span>
          <span className="text-sm text-paper">{step.label[locale]}</span>
        </p>
        <p className="text-[15.5px] leading-[1.7] text-paper-dim">{step.detail?.[locale]}</p>
      </div>

      {isReverseStep ? (
        <section className="space-y-3 rounded-lg border border-white/10 bg-ink-900/40 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <StatusPill tone={reversal.foundAt === null ? 'bad' : 'ok'}>
              {pick({ zh: '尝试', en: 'attempts' })} {reversal.attempts}
              {reversal.foundAt === null ? '' : ` · x = ${reversal.foundAt}`}
            </StatusPill>
            <p className="text-[15.5px] leading-[1.7] text-paper-dim">
              {pick({
                zh: `假装指数丢了：已知 ${base}^{?} mod ${modulus} = ${finalResult}，从 x = 1 开始逐个试。`,
                en: `Pretend the exponent is lost: given ${base}^{?} mod ${modulus} = ${finalResult}, try x = 1, 2, 3… in order.`,
              })}
            </p>
          </div>

          <p className="text-[15.5px] leading-[1.7] text-paper-dim">
            {reversal.foundAt === null
              ? pick({
                  zh: `把 ${reversal.attempts} 个候选指数都试完了，没有撞上 ${finalResult}。`,
                  en: `All ${reversal.attempts} candidate exponents were tried; none produced ${finalResult}.`,
                })
              : pick({
                  zh: `第 ${reversal.attempts} 次命中最小的指数 x = ${reversal.foundAt}：${base}^{${reversal.foundAt}} mod ${modulus} = ${finalResult}。指数会循环，答案可能不止一个。`,
                  en: `Attempt ${reversal.attempts} hits the smallest exponent x = ${reversal.foundAt}: ${base}^{${reversal.foundAt}} mod ${modulus} = ${finalResult}. Exponents cycle, so the smallest answer need not be the only one.`,
                })}
          </p>

          <Callout tone="warn" className="py-2">
            {pick({
              zh: `小数字可以暴力、大数字不行：${modulus} 个候选一秒试完，p 到 2048 位时枚举次数超过宇宙原子数。`,
              en: `Brute force works on toys, not on real numbers: ${modulus} candidates take a second; 2048-bit p has more candidates than atoms in the universe.`,
            })}
          </Callout>
        </section>
      ) : null}
    </div>
  );
}
