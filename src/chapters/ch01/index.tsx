import { useMemo, useState } from 'react';
import { useLocale } from '../../i18n';
import { useDemoPlayback } from '../../lib/demo';
import { StepControls } from '../../components/ui/StepControls';
import { RangeControl } from '../../components/ui/RangeControl';
import { StatusPill } from '../../components/ui/StatusPill';
import { Button } from '../../components/ui/Button';
import { cn } from '../../lib/cn';

/** Printable ASCII is 95 code points, from 32 (space) to 126 (~). */
const PRINTABLE_START = 32;
const PRINTABLE_COUNT = 95;
const MAX_LENGTH = 40;
const DEFAULT_TEXT = '明天下午三点，老地方';
const ASCII_SAMPLE = 'Meet me at the old place, 3pm.';
const SHIFT_CANDIDATES = Array.from({ length: 25 }, (_, i) => i + 1);

type Display = 'idle' | 'cipher' | 'plain';
type Channel = 'secure' | 'tapped';

/** Per-step choices, so navigating to another step restores that step's default. */
interface Overrides {
  step: number;
  display?: Display;
  channel?: Channel;
  trial?: number;
}

const STEPS = [
  {
    id: 'plaintext',
    label: { zh: '明文', en: 'Plaintext' },
    detail: {
      zh: '先写一句要发出去的话。它现在是明文：任何拿到它的人都能直接读懂。',
      en: 'Start with a sentence to send. It is plaintext — anyone who holds it can read it outright.',
    },
  },
  {
    id: 'key',
    label: { zh: '共享密钥', en: 'Shared key' },
    detail: {
      zh: '加密和解密用同一个数：1 到 25 的位移量。问题是，这个数怎么让对方也拿到？',
      en: 'The same number locks and unlocks: a shift from 1 to 25. The trouble is getting it to the other side.',
    },
  },
  {
    id: 'encrypt',
    label: { zh: '加密', en: 'Encrypt' },
    detail: {
      zh: '每个可打印字符的码位加上钥匙，在 95 个可打印 ASCII 里折回：(码位 − 32 + 位移) mod 95 + 32。',
      en: 'Add the key to each code, wrapping inside the 95 printable ASCII slots: (code − 32 + shift) mod 95 + 32.',
    },
  },
  {
    id: 'ciphertext',
    label: { zh: '密文', en: 'Ciphertext' },
    detail: {
      zh: '密文看起来像乱码，可它只是同一段文字被整体挪动。拿着钥匙的人一秒钟就能还原。',
      en: 'The output looks like noise, yet it is the same text nudged along. Whoever holds the key restores it in a second.',
    },
  },
  {
    id: 'channel',
    label: { zh: '信道', en: 'The wire' },
    detail: {
      zh: '切到「被窃听」：Eve 抄走密文，也拿到了钥匙。位移只有 25 种可能，她挨个试一遍用不了一秒。',
      en: 'Switch to “Tapped”. Eve copies the ciphertext and gets the key too. With only 25 possible shifts, trying each takes under a second.',
    },
  },
  {
    id: 'conclusion',
    label: { zh: '结论', en: 'Conclusion' },
    detail: {
      zh: '密钥必须另外安全送达，而「另外」那条信道又需要另一把钥匙。死结就在这里。',
      en: 'The key must reach the other side by some other safe route, and that route needs a key of its own. There is the deadlock.',
    },
  },
] as const;

const COPY = {
  plaintext: { zh: '明文', en: 'Plaintext' },
  ciphertext: { zh: '密文', en: 'Ciphertext' },
  key: { zh: '共享密钥', en: 'Shared key' },
  channel: { zh: '信道', en: 'Channel' },
  inputAria: { zh: '要发送的明文', en: 'Plaintext to send' },
  asciiOnly: {
    zh: '只有可打印 ASCII 会被移位，中文原样保留。',
    en: 'Only printable ASCII shifts; other characters stay as they are.',
  },
  useSample: { zh: '换成 ASCII 示例', en: 'Use an ASCII sample' },
  allShiftable: { zh: '全部字符都可移位。', en: 'Every character can shift.' },
  emptyHint: { zh: '最多 40 个字符。', en: 'Up to 40 characters.' },
  counterLabel: { zh: '字数', en: 'Characters' },
  pillIdle: { zh: '未加密', en: 'Not encrypted' },
  pillCipher: { zh: '已加密', en: 'Encrypted' },
  pillUnshifted: { zh: '未移位', en: 'Unchanged' },
  pillPlain: { zh: '已还原', en: 'Restored' },
  idleText: { zh: '按「加密」生成密文', en: 'Press “Encrypt” to make ciphertext' },
  idleNote: { zh: '这一步只需要一句话和一把钥匙。', en: 'All you need is one sentence and one key.' },
  gibberishNote: {
    zh: '看起来像乱码——只是同一段文字被整体挪了位。',
    en: 'It looks like noise — the same text, nudged along.',
  },
  passthroughNote: {
    zh: '这句话没有可移位的 ASCII 字符，密文与原文相同。',
    en: 'No printable ASCII here, so the ciphertext equals the original.',
  },
  recoveredNote: {
    zh: '逐字比对：解密结果与原文完全一致。',
    en: 'Character for character, the decryption matches the original.',
  },
  encrypt: { zh: '加密', en: 'Encrypt' },
  decrypt: { zh: '解密', en: 'Decrypt' },
  statusIdle: { zh: '尚未加密', en: 'Not encrypted yet' },
  keyLabel: { zh: '位移量（密钥）', en: 'Shift (the key)' },
  keyHint: { zh: '双方必须事先拥有同一个数', en: 'Both sides must already hold the same number' },
  secure: { zh: '安全信道', en: 'Secure' },
  tapped: { zh: '被窃听', en: 'Tapped' },
  channelSecureHint: { zh: 'Eve 看不到任何东西。', en: 'Eve sees nothing.' },
  channelTappedHint: { zh: 'Eve 正在抄下密文和钥匙。', en: 'Eve is copying the ciphertext and the key.' },
  eveTitle: { zh: 'Eve · 窃听者', en: 'Eve, the eavesdropper' },
  evePill: { zh: '截获成功', en: 'Captured' },
  eveCipherLabel: { zh: '截获密文：', en: 'Ciphertext: ' },
  eveKeyLabel: { zh: '截获密钥：', en: 'Key: ' },
  eve25: {
    zh: '位移只有 1–25 共 25 种可能，一眼就能试完。',
    en: 'The shift is one of only 25 values; one glance tries them all.',
  },
  trialSummary: { zh: '替她把 25 种位移都试一遍', en: 'Let her try all 25 shifts' },
  trialLabel: { zh: '试解', en: 'Try' },
  trialMatch: { zh: '与原文一致——钥匙被猜中。', en: 'Matches the original — the key was guessed.' },
  trialMiss: { zh: '仍是乱码。', en: 'Still noise.' },
  trialFlat: {
    zh: '没有可移位字符，每种位移结果都一样。',
    en: 'No shiftable characters, so every shift gives the same text.',
  },
  knotTitle: { zh: '死结', en: 'The deadlock' },
  knot: {
    zh: '钥匙必须另外安全送达——这就是非对称加密要解决的死结。',
    en: 'The key has to arrive safely by some other route. That is the deadlock public-key cryptography exists to break.',
  },
};

function isPrintableAscii(code: number): boolean {
  return code >= PRINTABLE_START && code < PRINTABLE_START + PRINTABLE_COUNT;
}

/**
 * Toy shift over printable ASCII: ((code - 32) + shift) % 95 + 32.
 * Code points outside that range are passed through untouched, so the toy
 * stays perfectly reversible for mixed-language input.
 */
function shiftText(text: string, shift: number): string {
  return Array.from(text)
    .map((char) => {
      const code = char.codePointAt(0) ?? 0;
      if (!isPrintableAscii(code)) return char;
      const moved = ((code - PRINTABLE_START + shift) % PRINTABLE_COUNT) + PRINTABLE_START;
      return String.fromCharCode(moved);
    })
    .join('');
}

function panelClass(active: boolean): string {
  return cn(
    'rounded-lg border p-4 transition-colors duration-200 motion-reduce:transition-none',
    active ? 'border-copper/70 bg-copper/10' : 'border-white/10 bg-ink-900/40',
  );
}

export default function Demo() {
  const { locale, pick } = useLocale();
  const [text, setText] = useState(DEFAULT_TEXT);
  const [shift, setShift] = useState(7);
  const [overrides, setOverrides] = useState<Overrides | null>(null);
  const playback = useDemoPlayback('ch01', STEPS.length);
  const index = playback.index;
  const step = STEPS[index] ?? STEPS[0];

  const scoped = overrides && overrides.step === index ? overrides : null;
  const display: Display = scoped?.display ?? (index >= 2 ? 'cipher' : 'idle');
  const channel: Channel = scoped?.channel ?? (index === 4 ? 'tapped' : 'secure');

  const ciphertext = useMemo(() => shiftText(text, shift), [text, shift]);
  const recovered = useMemo(() => shiftText(ciphertext, PRINTABLE_COUNT - shift), [ciphertext, shift]);

  const characters = Array.from(text);
  const shiftableCount = characters.filter((char) => isPrintableAscii(char.codePointAt(0) ?? 0)).length;
  const hasPassthrough = shiftableCount < characters.length;

  const trial = scoped?.trial;
  const trialText = trial === undefined ? '' : shiftText(ciphertext, PRINTABLE_COUNT - trial);
  const trialMatches = trial === shift;

  const patch = (next: Partial<Omit<Overrides, 'step'>>) => {
    setOverrides({ ...scoped, step: index, ...next });
  };
  const useAsciiSample = () => {
    setText(ASCII_SAMPLE);
    setOverrides(null);
  };

  const statusText =
    display === 'plain'
      ? pick({ zh: '已解密 · 与原文逐字一致', en: 'Decrypted · identical to the original' })
      : display === 'cipher'
        ? shiftableCount > 0
          ? pick({
              zh: `已加密 · ${shiftableCount} 个 ASCII 字符被移位`,
              en: `Encrypted · ${shiftableCount} ASCII characters shifted`,
            })
          : pick({ zh: '没有可移位的 ASCII 字符', en: 'No printable ASCII to shift' })
        : pick(COPY.statusIdle);

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <section aria-label={pick(COPY.plaintext)} className={panelClass(index === 0)}>
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-mono text-[10px] tracking-[0.18em] text-paper-dim uppercase">
              {pick(COPY.plaintext)}
            </p>
            <span className="font-mono text-[10px] text-paper-dim tabular-nums">
              <span className="sr-only">{pick(COPY.counterLabel)} </span>
              {text.length}/{MAX_LENGTH}
            </span>
          </div>
          <input
            type="text"
            value={text}
            maxLength={MAX_LENGTH}
            onChange={(event) => {
              setText(event.target.value);
              setOverrides(null);
            }}
            aria-label={pick(COPY.inputAria)}
            aria-describedby="ch01-input-hint"
            autoComplete="off"
            spellCheck={false}
            className="mt-2 h-9 w-full rounded-md border border-white/15 bg-ink-950/60 px-2.5 font-mono text-sm text-paper transition-colors duration-200 focus-visible:border-cyan/70 motion-reduce:transition-none"
          />
          <p id="ch01-input-hint" className="mt-2 text-[11px] leading-snug text-paper-dim">
            {characters.length === 0 ? (
              pick(COPY.emptyHint)
            ) : hasPassthrough ? (
              <>
                {pick(COPY.asciiOnly)}{' '}
                <button
                  type="button"
                  onClick={useAsciiSample}
                  className="text-cyan underline decoration-cyan/50 underline-offset-2 transition-colors hover:text-paper motion-reduce:transition-none"
                >
                  {pick(COPY.useSample)}
                </button>
              </>
            ) : (
              pick(COPY.allShiftable)
            )}
          </p>
        </section>

        <section
          aria-label={pick(COPY.ciphertext)}
          className={panelClass(index === 2 || index === 3)}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[10px] tracking-[0.18em] text-paper-dim uppercase">
              {pick(COPY.ciphertext)}
            </p>
            <StatusPill
              tone={
                display === 'plain'
                  ? 'ok'
                  : display === 'cipher'
                    ? shiftableCount > 0
                      ? 'bad'
                      : 'idle'
                    : 'idle'
              }
            >
              {display === 'plain'
                ? pick(COPY.pillPlain)
                : display === 'cipher'
                  ? shiftableCount > 0
                    ? pick(COPY.pillCipher)
                    : pick(COPY.pillUnshifted)
                  : pick(COPY.pillIdle)}
            </StatusPill>
          </div>
          <p
            className={cn(
              'mt-2 min-h-10 font-mono text-sm leading-snug break-all',
              display === 'idle' ? 'text-paper-dim' : 'text-paper',
            )}
          >
            {display === 'idle'
              ? pick(COPY.idleText)
              : display === 'cipher'
                ? ciphertext || '—'
                : recovered || '—'}
          </p>
          <p className="mt-1 text-[11px] leading-snug text-paper-dim">
            {display === 'plain'
              ? pick(COPY.recoveredNote)
              : display === 'idle'
                ? pick(COPY.idleNote)
                : shiftableCount > 0
                  ? pick(COPY.gibberishNote)
                  : (
                    <>
                      {pick(COPY.passthroughNote)}{' '}
                      <button
                        type="button"
                        onClick={useAsciiSample}
                        className="text-cyan underline decoration-cyan/50 underline-offset-2 transition-colors hover:text-paper motion-reduce:transition-none"
                      >
                        {pick(COPY.useSample)}
                      </button>
                    </>
                  )}
          </p>
        </section>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <section aria-label={pick(COPY.key)} className={panelClass(index === 1)}>
          <p className="font-mono text-[10px] tracking-[0.18em] text-paper-dim uppercase">
            {pick(COPY.key)}
          </p>
          <RangeControl
            className="mt-2"
            label={pick(COPY.keyLabel)}
            value={shift}
            min={1}
            max={25}
            onChange={(next) => {
              setShift(next);
              setOverrides(null);
            }}
            formatValue={(value) => `+${value}`}
            hint={pick(COPY.keyHint)}
          />
        </section>

        <section aria-label={pick(COPY.channel)} className={panelClass(index === 4)}>
          <p className="font-mono text-[10px] tracking-[0.18em] text-paper-dim uppercase">
            {pick(COPY.channel)}
          </p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={pick(COPY.channel)}>
            <Button
              variant={channel === 'secure' ? 'primary' : 'ghost'}
              aria-pressed={channel === 'secure'}
              onClick={() => patch({ channel: 'secure' })}
              className="flex-1"
            >
              {pick(COPY.secure)}
            </Button>
            <Button
              variant={channel === 'tapped' ? 'primary' : 'ghost'}
              aria-pressed={channel === 'tapped'}
              onClick={() => patch({ channel: 'tapped' })}
              className="flex-1"
            >
              {pick(COPY.tapped)}
            </Button>
          </div>
          <p className="mt-2 text-[11px] leading-snug text-paper-dim">
            {channel === 'tapped' ? pick(COPY.channelTappedHint) : pick(COPY.channelSecureHint)}
          </p>
        </section>
      </div>

      {channel === 'tapped' ? (
        <section aria-label={pick(COPY.eveTitle)} className={panelClass(index === 4)}>
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[10px] tracking-[0.18em] text-copper-soft uppercase">
              {pick(COPY.eveTitle)}
            </p>
            <StatusPill tone="bad">{pick(COPY.evePill)}</StatusPill>
          </div>
          <p className="mt-2 text-[11px] leading-snug text-paper-dim">
            {pick(COPY.eveCipherLabel)}
            <span className="font-mono break-all text-paper">{ciphertext || '—'}</span>
          </p>
          <p className="mt-1 text-[11px] leading-snug text-paper-dim">
            {pick(COPY.eveKeyLabel)}
            <span className="font-mono text-paper">+{shift}</span> · {pick(COPY.eve25)}
          </p>
          <details className="mt-2">
            <summary className="cursor-pointer font-mono text-[11px] text-cyan">
              {pick(COPY.trialSummary)}
            </summary>
            <div className="mt-2 flex flex-wrap items-center gap-1">
              <span className="mr-1 font-mono text-[10px] tracking-[0.14em] text-paper-dim uppercase">
                {pick(COPY.trialLabel)}
              </span>
              {SHIFT_CANDIDATES.map((candidate) => (
                <button
                  key={candidate}
                  type="button"
                  aria-pressed={trial === candidate}
                  aria-label={`${pick(COPY.trialLabel)} ${candidate}`}
                  onClick={() => patch({ trial: candidate })}
                  className={cn(
                    'grid h-6 min-w-6 place-items-center rounded font-mono text-[10px] tabular-nums transition-colors motion-reduce:transition-none',
                    trial === candidate
                      ? 'bg-copper text-ink-950'
                      : 'border border-white/10 text-paper-dim hover:border-copper/60 hover:text-paper',
                  )}
                >
                  {candidate}
                </button>
              ))}
            </div>
            {trial !== undefined ? (
              <p className="mt-2 font-mono text-[11px] leading-snug break-all text-paper-dim">
                <span className="text-cyan">{trial}</span> → {trialText.slice(0, 32)}
                {trialText.length > 32 ? '…' : ''}{' '}
                <span className={trialMatches && shiftableCount > 0 ? 'text-copper-soft' : 'text-paper-dim'}>
                  {shiftableCount === 0
                    ? pick(COPY.trialFlat)
                    : trialMatches
                      ? pick(COPY.trialMatch)
                      : pick(COPY.trialMiss)}
                </span>
              </p>
            ) : null}
          </details>
        </section>
      ) : null}

      {index === STEPS.length - 1 ? (
        <div className="rounded-lg border border-copper/70 bg-copper/10 p-4 transition-colors duration-200 motion-reduce:transition-none">
          <p className="font-mono text-[10px] tracking-[0.18em] text-copper uppercase">
            {pick(COPY.knotTitle)}
          </p>
          <p className="mt-1 text-sm leading-snug text-paper">{pick(COPY.knot)}</p>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="primary"
          onClick={() => patch({ display: 'cipher' })}
          disabled={characters.length === 0}
        >
          {pick(COPY.encrypt)}
        </Button>
        <Button onClick={() => patch({ display: 'plain' })} disabled={characters.length === 0}>
          {pick(COPY.decrypt)}
        </Button>
        <p className="text-[11px] text-paper-dim tabular-nums sm:ml-auto" aria-live="polite">
          {statusText}
        </p>
      </div>

      <StepControls playback={playback} announce={step.label[locale]} />

      <p className="text-sm leading-relaxed text-paper-dim">{pick(step.detail)}</p>
    </div>
  );
}
