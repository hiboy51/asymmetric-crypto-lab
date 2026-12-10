import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocale } from '../../i18n';
import { useDemoPlayback } from '../../lib/demo';
import { useDemoSlot } from '../../lib/hashRoute';
import type { TraceStep } from '../../lib/types';
import { StepControls } from '../../components/ui/StepControls';
import { NumberBoard, type NumberItem } from '../../components/ui/NumberBoard';
import { RangeControl } from '../../components/ui/RangeControl';
import { StatusPill } from '../../components/ui/StatusPill';
import { Callout } from '../../components/ui/Callout';
import { Button } from '../../components/ui/Button';
import { gcd, mod } from '../../lib/crypto/mod';
import { rsaKeygen, rsaTrace, sign, signTrace, verify } from '../../lib/crypto/rsa';
import { demoRsaOaep } from '../../lib/crypto/webcrypto';
import { formatDuration } from '../../lib/format';
import { cn } from '../../lib/cn';

const PRIMES: readonly number[] = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61];
const E_CANDIDATES: readonly number[] = [3, 5, 7, 11, 13, 17, 19, 23];
const DEFAULT_P = 61;
const DEFAULT_Q = 53;
const DEFAULT_E = 17;
const DEFAULT_M = 65;
const CRYPT_STEP_COUNT = 11;
const SIGN_STEP_COUNT = 5;

type Mode = 'crypt' | 'sign';

interface RealRun {
  ciphertextChars: number;
  modulusBits: number;
  ms: number;
}

interface ParamSelectProps {
  id: string;
  label: string;
  value: number;
  options: readonly number[];
  onChange: (value: number) => void;
  optionLabel?: (value: number) => string;
  className?: string;
}

function ParamSelect({ id, label, value, options, onChange, optionLabel, className }: ParamSelectProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="block font-mono text-[12px] uppercase tracking-[0.18em] text-paper-dim">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-1 w-full rounded-md border border-white/15 bg-ink-900 px-2 py-1.5 font-mono text-sm text-paper tabular-nums transition-colors hover:border-copper/50 motion-reduce:transition-none"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {optionLabel ? optionLabel(option) : option}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function Demo() {
  const { pick } = useLocale();
  const [mode, setMode] = useState<Mode>('crypt');
  const [p, setP] = useState(DEFAULT_P);
  const [q, setQ] = useState(DEFAULT_Q);
  const [e, setE] = useState(DEFAULT_E);
  const [m, setM] = useState(DEFAULT_M);
  const [tampered, setTampered] = useState(false);
  const [real, setReal] = useState<RealRun | null>(null);
  const [realError, setRealError] = useState('');
  const [realBusy, setRealBusy] = useState(false);

  const n = BigInt(p) * BigInt(q);
  const phi = (BigInt(p) - 1n) * (BigInt(q) - 1n);
  const distinct = p !== q;
  const eValid = gcd(BigInt(e), phi) === 1n;
  const maxM = Number(n - 1n);
  const message = Math.min(m, maxM);

  // Shrinking p/q shrinks n; keep the slider value inside its new range.
  useEffect(() => {
    if (m > maxM) setM(maxM);
  }, [m, maxM]);
  const valid = distinct && eValid;

  const eCandidates = useMemo(() => E_CANDIDATES.filter((candidate) => gcd(BigInt(candidate), phi) === 1n), [phi]);
  // Keep an invalid e in the list so the select can still show what went wrong.
  const eOptions = useMemo(
    () => (eCandidates.includes(e) ? eCandidates : [...eCandidates, e].sort((a, b) => a - b)),
    [eCandidates, e],
  );

  const total = mode === 'crypt' ? CRYPT_STEP_COUNT : SIGN_STEP_COUNT;

  const cryptSteps = useMemo<TraceStep[]>(
    () => (valid ? rsaTrace(BigInt(p), BigInt(q), BigInt(e), BigInt(message)) : []),
    [valid, p, q, e, message],
  );

  const key = useMemo(
    () => (valid ? rsaKeygen(BigInt(p), BigInt(q), BigInt(e)) : null),
    [valid, p, q, e],
  );

  const signature = useMemo(() => {
    if (!key) return null;
    const h = mod(BigInt(message), key.n);
    const s = sign(BigInt(message), key.d, key.n);
    const tamperedS = mod(s + 1n, key.n);
    return {
      n: key.n,
      e: key.e,
      d: key.d,
      h,
      s,
      tamperedS,
      intactH: verify(s, key.e, key.n),
      tamperedH: verify(tamperedS, key.e, key.n),
    };
  }, [key, message]);

  const signSteps = useMemo<TraceStep[]>(() => {
    if (!signature) return [];
    const base = signTrace(BigInt(message), signature.d, signature.n, signature.e);
    const last = base[base.length - 1];
    if (!last) return base;

    const state: Record<string, string> = {
      ...last.state,
      s: signature.s.toString(),
      s2: tampered ? signature.tamperedS.toString() : '—',
      h: signature.h.toString(),
      h2: (tampered ? signature.tamperedH : signature.intactH).toString(),
    };

    const patched: TraceStep = tampered
      ? {
          ...last,
          id: 'sig-tampered',
          label: { zh: '⑤ 篡改签名，验签失败', en: '5. A tampered signature fails' },
          detail: {
            zh: `把签名加 1：s′ = ${signature.s} + 1 = ${signature.tamperedS}（mod n）。用公钥 e = ${signature.e} 验签得到 h′ = ${signature.tamperedH}，与原摘要 h = ${signature.h} 不同，验签不通过。`,
            en: `Add 1 to the signature: s′ = ${signature.s} + 1 = ${signature.tamperedS} (mod n). Verifying with the public exponent e = ${signature.e} yields h′ = ${signature.tamperedH}, which no longer equals the digest h = ${signature.h}. Verification fails.`,
          },
          state,
          highlight: ['s2', 'h2'],
        }
      : {
          ...last,
          id: 'sig-intact',
          label: { zh: '⑤ 原签名验签通过', en: '5. The unchanged signature verifies' },
          detail: {
            zh: `不改动签名：用 e = ${signature.e} 验签 s = ${signature.s}，得到 h′ = ${signature.intactH}，与摘要 h = ${signature.h} 一致，验签通过。打开上方的「篡改签名」再走一遍，会看到它立刻失效。`,
            en: `Leave the signature alone: verifying s = ${signature.s} with e = ${signature.e} gives h′ = ${signature.intactH}, matching the digest h = ${signature.h}. The signature is valid. Turn on “tamper” above and replay to watch it fail.`,
          },
          state,
          highlight: ['s', 'h2'],
        };

    return [...base.slice(0, -1), patched];
  }, [signature, tampered, message]);

  const playback = useDemoPlayback('ch04', total);
  const slot = useDemoSlot('ch04');
  const index = Math.min(playback.index, total - 1);

  // `#/ch04/sign/0` (or any sign/step link) opens the signature mode directly,
  // so §4.4 does not have to explain "now find the mode switch".
  useEffect(() => {
    if (slot !== 'sign') return;
    setMode('sign');
    playback.go(0);
    // Intentionally only react to slot changes; switching mode by hand is local state.
  }, [slot]);
  const steps = mode === 'crypt' ? cryptSteps : signSteps;
  const activeStep: TraceStep | undefined = steps[index] ?? steps[0];
  // The URL can still hold a step from the other mode for one render; never let
  // the transport show "step 11 of 5".
  const displayPlayback = { ...playback, index, atStart: index === 0, atEnd: index >= total - 1 };

  const switchMode = (next: Mode) => {
    if (next === mode) return;
    setMode(next);
    playback.go(0);
  };

  const toggleTamper = () => {
    setTampered((current) => {
      const next = !current;
      if (next) playback.go(SIGN_STEP_COUNT - 1);
      return next;
    });
  };

  const runReal = useCallback(async () => {
    setRealBusy(true);
    setRealError('');
    try {
      const result = await demoRsaOaep('你好，世界');
      setReal({
        ciphertextChars: result.ciphertextB64.length,
        modulusBits: result.modulusBits,
        ms: result.ms,
      });
    } catch (error) {
      setReal(null);
      setRealError(error instanceof Error ? error.message : String(error));
    } finally {
      setRealBusy(false);
    }
  }, []);

  const invalidReason = distinct
    ? pick({
        zh: `e = ${e} 与 φ = ${phi} 不互素，扩展欧几里得求不出 d。换一个 e，或者换一组 p、q。`,
        en: `e = ${e} and φ = ${phi} are not coprime, so d has no inverse. Pick another e, or a different p and q.`,
      })
    : pick({
        zh: 'p 与 q 必须是两个不同的素数，否则 n 只有一个质因数。',
        en: 'p and q must be two distinct primes; otherwise n has a single prime factor.',
      });

  let boardItems: NumberItem[] = [];
  if (activeStep && mode === 'crypt') {
    const highlight = activeStep.highlight ?? [];
    boardItems = [
      {
        key: 'p',
        label: pick({ zh: 'p · 素数', en: 'p · prime' }),
        value: activeStep.state.p ?? '—',
        highlight: highlight.includes('p'),
      },
      {
        key: 'q',
        label: pick({ zh: 'q · 素数', en: 'q · prime' }),
        value: activeStep.state.q ?? '—',
        highlight: highlight.includes('q'),
      },
      {
        key: 'n',
        label: pick({ zh: 'n = p·q · 模数', en: 'n = p·q · modulus' }),
        value: activeStep.state.n ?? '—',
        highlight: highlight.includes('n'),
      },
      {
        key: 'phi',
        label: pick({ zh: 'φ = (p−1)(q−1)', en: 'φ = (p−1)(q−1)' }),
        value: activeStep.state.phi ?? '—',
        highlight: highlight.includes('phi'),
      },
      {
        key: 'e',
        label: pick({ zh: 'e · 公钥', en: 'e · public' }),
        value: activeStep.state.e ?? '—',
        highlight: highlight.includes('e'),
      },
      {
        key: 'd',
        label: pick({ zh: 'd · 私钥', en: 'd · private' }),
        value: activeStep.state.d ?? '—',
        highlight: highlight.includes('d'),
      },
      {
        key: 'm',
        label: pick({ zh: 'm · 消息', en: 'm · message' }),
        value: activeStep.state.m ?? '—',
        highlight: highlight.includes('m'),
      },
      {
        key: 'c',
        label: pick({ zh: 'c · 密文', en: 'c · ciphertext' }),
        value: activeStep.state.c ?? '—',
        highlight: highlight.includes('c'),
      },
    ];
  } else if (activeStep && signature) {
    const highlight = activeStep.highlight ?? [];
    boardItems = [
      {
        key: 'n',
        label: pick({ zh: 'n = p·q · 模数', en: 'n = p·q · modulus' }),
        value: signature.n.toString(),
        highlight: highlight.includes('n'),
      },
      {
        key: 'e',
        label: pick({ zh: 'e · 公钥', en: 'e · public' }),
        value: signature.e.toString(),
        highlight: highlight.includes('e'),
      },
      {
        key: 'd',
        label: pick({ zh: 'd · 私钥', en: 'd · private' }),
        value: signature.d.toString(),
        highlight: highlight.includes('d'),
      },
      {
        key: 'm',
        label: pick({ zh: 'm · 消息', en: 'm · message' }),
        value: String(message),
        highlight: highlight.includes('m'),
      },
      {
        key: 'h',
        label: pick({ zh: 'h · 摘要', en: 'h · digest' }),
        value: activeStep.state.h ?? '—',
        highlight: highlight.includes('h'),
      },
      {
        key: 's',
        label: pick({ zh: 's · 签名', en: 's · signature' }),
        value: activeStep.state.s ?? '—',
        highlight: highlight.includes('s'),
      },
      {
        key: 's2',
        label: pick({ zh: 's′ = s + 1', en: 's′ = s + 1' }),
        value: activeStep.state.s2 ?? '—',
        highlight: highlight.includes('s2'),
      },
      {
        key: 'h2',
        label: pick({ zh: 'h′ · 验签结果', en: 'h′ · verify result' }),
        value: activeStep.state.h2 ?? '—',
        highlight: highlight.includes('h2'),
      },
    ];
  }

  const verdict =
    index < 3 ? (
      <StatusPill tone="idle">{pick({ zh: '尚未验签', en: 'Not verified yet' })}</StatusPill>
    ) : index >= 4 && tampered ? (
      <StatusPill tone="bad">{pick({ zh: '不通过', en: 'Invalid' })}</StatusPill>
    ) : (
      <StatusPill tone="ok">{pick({ zh: '通过', en: 'Valid' })}</StatusPill>
    );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label={pick({ zh: '演示模式', en: 'Demo mode' })} className="flex gap-2">
          <Button
            variant={mode === 'crypt' ? 'primary' : 'ghost'}
            aria-pressed={mode === 'crypt'}
            onClick={() => switchMode('crypt')}
          >
            {pick({ zh: '加解密', en: 'Encrypt & decrypt' })}
          </Button>
          <Button
            variant={mode === 'sign' ? 'primary' : 'ghost'}
            aria-pressed={mode === 'sign'}
            onClick={() => switchMode('sign')}
          >
            {pick({ zh: '数字签名', en: 'Signature' })}
          </Button>
        </div>

        <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
          {valid ? (
            <StatusPill tone="ok">{pick({ zh: '密钥可用', en: 'Key valid' })}</StatusPill>
          ) : (
            <StatusPill tone="bad">
              {distinct ? pick({ zh: 'e 与 φ 不互素', en: 'e not coprime to φ' }) : pick({ zh: 'p 与 q 相同', en: 'p equals q' })}
            </StatusPill>
          )}

          {mode === 'sign' && valid ? (
            <button
              type="button"
              role="switch"
              aria-checked={tampered}
              onClick={toggleTamper}
              className={cn(
                'inline-flex items-center gap-2 rounded-md border px-2.5 py-1.5 font-mono text-[12.5px] tracking-wide transition-colors motion-reduce:transition-none',
                tampered ? 'border-copper/70 bg-copper/10 text-copper-soft' : 'border-white/15 text-paper-dim hover:border-copper/50',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'relative inline-block h-3.5 w-6 rounded-full transition-colors motion-reduce:transition-none',
                  tampered ? 'bg-copper' : 'bg-white/15',
                )}
              >
                <span
                  className={cn(
                    'absolute top-0.5 h-2.5 w-2.5 rounded-full bg-paper',
                    tampered ? 'left-3' : 'left-0.5',
                  )}
                />
              </span>
              <span>{pick({ zh: '篡改签名', en: 'Tamper' })}</span>
              <span className={cn('transition-colors motion-reduce:transition-none', tampered ? 'text-paper' : 'text-paper-dim')}>
                {tampered ? pick({ zh: '开', en: 'on' }) : pick({ zh: '关', en: 'off' })}
              </span>
            </button>
          ) : null}

          {mode === 'sign' && valid ? verdict : null}
        </div>
      </div>

      <div className="rounded-lg border border-white/10 bg-ink-900/40 p-3">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <ParamSelect
            id="rsa-p"
            label={pick({ zh: 'p · 素数', en: 'p · prime' })}
            value={p}
            options={PRIMES}
            onChange={setP}
          />
          <ParamSelect
            id="rsa-q"
            label={pick({ zh: 'q · 素数', en: 'q · prime' })}
            value={q}
            options={PRIMES}
            onChange={setQ}
          />
          <ParamSelect
            id="rsa-e"
            label={pick({ zh: 'e · 公钥指数', en: 'e · public exponent' })}
            value={e}
            options={eOptions}
            onChange={setE}
            optionLabel={(candidate) =>
              candidate === e && !eValid
                ? `${candidate} · ${pick({ zh: '不互素', en: 'not coprime' })}`
                : String(candidate)
            }
            className="col-span-2 sm:col-span-1"
          />
          <RangeControl
            className="col-span-2 sm:col-span-1"
            label={mode === 'sign' ? pick({ zh: '消息 m · 要签名', en: 'message m' }) : pick({ zh: '消息 m', en: 'message m' })}
            value={message}
            min={1}
            max={maxM}
            onChange={setM}
          />
        </div>
      </div>

      {!valid ? (
        <Callout tone="warn" title={pick({ zh: '参数不相容', en: 'Parameters do not fit' })}>
          {invalidReason}
        </Callout>
      ) : activeStep ? (
        <>
          <NumberBoard items={boardItems} columns={4} />
          <div>
            <StepControls playback={displayPlayback} announce={pick(activeStep.label)} />
            <p className="mt-3 text-[15.5px] leading-[1.7] text-paper-dim">
              {activeStep.detail ? pick(activeStep.detail) : ''}
            </p>
          </div>
        </>
      ) : null}

      <section className="space-y-2 rounded-lg border border-white/10 bg-ink-900/40 p-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-mono text-[12px] tracking-[0.18em] text-paper-dim uppercase">
              {pick({ zh: '真实规模 · RSA-2048 + OAEP', en: 'Real scale · RSA-2048 + OAEP' })}
            </p>
            {real ? <StatusPill tone="ok">{pick({ zh: '已完成', en: 'Done' })}</StatusPill> : null}
          </div>
          <Button
            variant="primary"
            onClick={() => void runReal()}
            disabled={realBusy}
            aria-busy={realBusy}
            className="w-full sm:w-auto"
          >
            {realBusy
              ? pick({ zh: '生成中…', en: 'Generating…' })
              : pick({ zh: '生成 2048 位密钥并加密一句话', en: 'Generate key & encrypt' })}
          </Button>
        </div>

        {realError ? (
          <Callout tone="warn" title={pick({ zh: 'WebCrypto 不可用', en: 'WebCrypto unavailable' })}>
            {pick({
              zh: '当前页面不在安全上下文（HTTPS 或 localhost）里，浏览器没有提供 WebCrypto，真实密钥生成不了。上面的教学演示不受影响。',
              en: 'This page is not in a secure context (HTTPS or localhost), so the browser withholds WebCrypto and no real key can be generated. The toy demo above still works.',
            })}
            <span className="mt-1 block font-mono text-[12.5px] break-all text-copper-soft">{realError}</span>
          </Callout>
        ) : null}

        {real ? (
          <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1 font-mono text-xs text-paper-dim">
            <span>
              {pick({ zh: '密文 base64', en: 'ciphertext base64' })}{' '}
              <span className="text-sm text-copper-soft tabular-nums">{real.ciphertextChars}</span>{' '}
              {pick({ zh: '字符', en: 'chars' })}
            </span>
            <span>
              {pick({ zh: '耗时', en: 'elapsed' })}{' '}
              <span className="text-sm text-paper tabular-nums">{formatDuration(real.ms)}</span>
            </span>
            <span>
              {pick({ zh: '模数', en: 'modulus' })}{' '}
              <span className="text-sm text-paper tabular-nums">{real.modulusBits} bit</span>
            </span>
          </p>
        ) : null}

        {!real && !realError ? (
          <p className="text-xs leading-relaxed text-paper-dim">
            {pick({
              zh: '点击按钮：浏览器现场生成密钥、用 OAEP 加密「你好，世界」，并计时。',
              en: 'Press the button: the browser generates a key on the spot, encrypts “你好，世界” with OAEP, and times it.',
            })}
          </p>
        ) : null}
      </section>

      <Callout tone="note" title={pick({ zh: '教科书 RSA ≠ 真实 RSA', en: 'Textbook RSA is not real RSA' })}>
        {pick({
          zh: '这里的 4 位数只是玩具：3233 一秒就能分解。真实 RSA 要用 2048 位模数，并加随机填充——加密用 OAEP，签名用 PSS——否则同样的消息每次加密结果都相同，还可能被拼接利用。',
          en: 'Real RSA uses a 2048-bit modulus and randomised padding — OAEP for encryption, PSS for signatures — or the same message encrypts identically every time.',
        })}
      </Callout>
    </div>
  );
}
