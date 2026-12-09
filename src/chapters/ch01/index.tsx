import { useMemo, useState } from 'react';
import { useLocale } from '../../i18n';
import { useDemoPlayback } from '../../lib/demo';
import {
  CAESAR_KEYS,
  CAESAR_KEY_COUNT,
  caesarDecrypt,
  caesarShift,
  countLetters,
} from '../../lib/caesar';
import { StepControls } from '../../components/ui/StepControls';
import { RangeControl } from '../../components/ui/RangeControl';
import { StatusPill } from '../../components/ui/StatusPill';
import { Button } from '../../components/ui/Button';
import { cn } from '../../lib/cn';

const MAX_LENGTH = 40;
const DEFAULT_TEXT = 'meet me at the old place at 3pm';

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
      zh: '字母表有 26 个字母，位移 0 和 26 都等于没动，所以真正不同的钥匙只有 1 到 25 这 25 把。加密和解密用同一把。',
      en: 'The alphabet has 26 letters, and shifts 0 and 26 leave the text unchanged, so only 25 distinct keys exist: 1 through 25. The same key locks and unlocks.',
    },
  },
  {
    id: 'encrypt',
    label: { zh: '加密', en: 'Encrypt' },
    detail: {
      zh: '每个字母往后挪 k 位，越过 Z 就绕回 A；大小写保留，空格、数字、标点不动。这就是凯撒位移的全部规则。',
      en: 'Move every letter k places forward, wrapping from Z back to A. Case is preserved; spaces, digits and punctuation stay put. That is the entire Caesar rule.',
    },
  },
  {
    id: 'ciphertext',
    label: { zh: '密文', en: 'Ciphertext' },
    detail: {
      zh: '密文看起来像乱码，其实只是每个字母被整体挪了相同距离。拿着钥匙的人一秒钟就能还原。',
      en: 'The output looks like noise, but every letter was nudged by the same distance. Whoever holds the key restores it in a second.',
    },
  },
  {
    id: 'channel',
    label: { zh: '信道', en: 'The wire' },
    detail: {
      zh: '切到「被窃听」：Eve 抄走密文。如果钥匙也在这条信道上送过，她连钥匙一起拿到；就算没有，25 把钥匙挨个试也用不了一毫秒。',
      en: 'Switch to “Tapped”: Eve copies the ciphertext. If the key travelled the same wire she has it too; even if not, trying all 25 takes under a millisecond.',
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
  toyBadge: { zh: '凯撒位移 · 教学玩具', en: 'Caesar shift · teaching toy' },
  keySpaceBadge: { zh: '钥匙空间 25', en: 'key space: 25' },
  lettersOnly: {
    zh: '只移位英文字母；空格、数字、标点、中文原样保留。',
    en: 'Only Latin letters shift; spaces, digits, punctuation and Chinese stay as they are.',
  },
  noLetters: {
    zh: '这段里没有英文字母，位移不会改变它——试试上面那句英文。',
    en: 'No Latin letters here, so the shift changes nothing — try the English sentence above.',
  },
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
  noLettersNote: {
    zh: '没有可移位的英文字母，密文与原文相同。',
    en: 'No Latin letters to move, so the ciphertext equals the original.',
  },
  recoveredNote: {
    zh: '逐字比对：解密结果与原文完全一致。',
    en: 'Character for character, the decryption matches the original.',
  },
  encrypt: { zh: '加密', en: 'Encrypt' },
  decrypt: { zh: '解密', en: 'Decrypt' },
  statusIdle: { zh: '尚未加密', en: 'Not encrypted yet' },
  keyLabel: { zh: '位移量（密钥）', en: 'Shift (the key)' },
  keyHint: {
    zh: '26 个字母 → 只有 25 把不同的钥匙（0 和 26 等于不加密）',
    en: '26 letters → only 25 distinct keys (0 and 26 leave the text unchanged)',
  },
  secure: { zh: '安全信道', en: 'Secure' },
  tapped: { zh: '被窃听', en: 'Tapped' },
  channelSecureHint: { zh: 'Eve 看不到任何东西。', en: 'Eve sees nothing.' },
  channelTappedHint: { zh: 'Eve 正在抄下密文和钥匙。', en: 'Eve is copying the ciphertext and the key.' },
  eveTitle: { zh: 'Eve · 窃听者', en: 'Eve, the eavesdropper' },
  evePill: { zh: '截获成功', en: 'Captured' },
  eveCipherLabel: { zh: '截获密文：', en: 'Ciphertext: ' },
  eveKeyLabel: { zh: '截获密钥：', en: 'Key: ' },
  eveKeyNote: {
    zh: '钥匙在同一条信道上送过去，她也抄到了。',
    en: 'The key travelled the same wire, so she copied it too.',
  },
  eveNoKey: {
    zh: `就算没抄到钥匙：凯撒位移只有 ${CAESAR_KEY_COUNT} 把，挨个试一遍用不了一毫秒。`,
    en: `Even without the key: a Caesar shift has only ${CAESAR_KEY_COUNT} keys, and trying them all takes under a millisecond.`,
  },
  trialSummary: {
    zh: `替她把 ${CAESAR_KEY_COUNT} 把钥匙都试一遍`,
    en: `Let her try all ${CAESAR_KEY_COUNT} keys`,
  },
  trialLabel: { zh: '试解', en: 'Try' },
  trialMatch: { zh: '与原文一致——钥匙被猜中。', en: 'Matches the original — the key was guessed.' },
  trialMiss: { zh: '仍是乱码。', en: 'Still noise.' },
  trialFlat: {
    zh: '没有可移位的字母，每种钥匙结果都一样。',
    en: 'No shiftable letters, so every key gives the same text.',
  },
  aesCompare: {
    zh: '真实世界的 AES-256 有 2²⁵⁶ ≈ 1.16×10⁷⁷ 把钥匙：同一套穷举思路，代价变成宇宙尺度。',
    en: 'AES-256 in the real world has 2²⁵⁶ ≈ 1.16×10⁷⁷ keys: the same brute-force idea, priced at cosmic scale.',
  },
  knotTitle: { zh: '死结', en: 'The deadlock' },
  knot: {
    zh: '钥匙必须另外安全送达——这就是非对称加密要解决的死结。',
    en: 'The key has to arrive safely by some other route. That is the deadlock public-key cryptography exists to break.',
  },
};

function panelClass(active: boolean): string {
  return cn(
    'rounded-lg border p-4 transition-colors duration-200 motion-reduce:transition-none',
    active ? 'border-copper/70 bg-copper/10' : 'border-white/10 bg-ink-900/40',
  );
}

export default function Demo() {
  const { locale, pick } = useLocale();
  const [text, setText] = useState(DEFAULT_TEXT);
  const [shift, setShift] = useState(3);
  const [overrides, setOverrides] = useState<Overrides | null>(null);
  const playback = useDemoPlayback('ch01', STEPS.length);
  const index = playback.index;
  const step = STEPS[index] ?? STEPS[0];

  const scoped = overrides && overrides.step === index ? overrides : null;
  const display: Display = scoped?.display ?? (index >= 2 ? 'cipher' : 'idle');
  const channel: Channel = scoped?.channel ?? (index === 4 ? 'tapped' : 'secure');

  const ciphertext = useMemo(() => caesarShift(text, shift), [text, shift]);
  const recovered = useMemo(() => caesarDecrypt(ciphertext, shift), [ciphertext, shift]);
  const letters = useMemo(() => countLetters(text), [text]);

  const trial = scoped?.trial;
  const trialText = trial === undefined ? '' : caesarDecrypt(ciphertext, trial);
  const trialMatches = trial === shift;

  const patch = (next: Partial<Omit<Overrides, 'step'>>) => {
    setOverrides({ ...scoped, step: index, ...next });
  };

  const statusText =
    display === 'plain'
      ? pick({ zh: '已解密 · 与原文逐字一致', en: 'Decrypted · identical to the original' })
      : display === 'cipher'
        ? letters > 0
          ? pick({ zh: `已加密 · ${letters} 个字母被移位`, en: `Encrypted · ${letters} letters shifted` })
          : pick({ zh: '没有可移位的字母', en: 'No Latin letters to shift' })
        : pick(COPY.statusIdle);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-sm border border-line-2 px-2 py-0.5 label-micro text-paper-faint">
          {pick(COPY.toyBadge)}
        </span>
        <span className="rounded-sm border border-line-1 px-2 py-0.5 label-micro text-paper-faint">
          {pick(COPY.keySpaceBadge)}
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <section aria-label={pick(COPY.plaintext)} className={panelClass(index === 0)}>
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-mono text-[12px] tracking-[0.18em] text-paper-dim uppercase">
              {pick(COPY.plaintext)}
            </p>
            <span className="font-mono text-[12px] text-paper-dim tabular-nums">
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
          <p id="ch01-input-hint" className="mt-2 text-[12.5px] leading-snug text-paper-dim">
            {text.length === 0 ? pick(COPY.emptyHint) : letters === 0 ? pick(COPY.noLetters) : pick(COPY.lettersOnly)}
          </p>
        </section>

        <section aria-label={pick(COPY.ciphertext)} className={panelClass(index === 2 || index === 3)}>
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[12px] tracking-[0.18em] text-paper-dim uppercase">
              {pick(COPY.ciphertext)}
            </p>
            <StatusPill
              tone={
                display === 'plain'
                  ? 'ok'
                  : display === 'cipher'
                    ? letters > 0
                      ? 'bad'
                      : 'idle'
                    : 'idle'
              }
            >
              {display === 'plain'
                ? pick(COPY.pillPlain)
                : display === 'cipher'
                  ? letters > 0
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
            {display === 'idle' ? pick(COPY.idleText) : display === 'cipher' ? ciphertext || '—' : recovered || '—'}
          </p>
          <p className="mt-1 text-[12.5px] leading-snug text-paper-dim">
            {display === 'plain'
              ? pick(COPY.recoveredNote)
              : display === 'idle'
                ? pick(COPY.idleNote)
                : letters > 0
                  ? pick(COPY.gibberishNote)
                  : pick(COPY.noLettersNote)}
          </p>
        </section>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <section aria-label={pick(COPY.key)} className={panelClass(index === 1)}>
          <p className="font-mono text-[12px] tracking-[0.18em] text-paper-dim uppercase">{pick(COPY.key)}</p>
          <RangeControl
            className="mt-2"
            label={pick(COPY.keyLabel)}
            value={shift}
            min={1}
            max={CAESAR_KEY_COUNT}
            onChange={(next) => {
              setShift(next);
              setOverrides(null);
            }}
            formatValue={(value) => `+${value}`}
            hint={pick(COPY.keyHint)}
          />
        </section>

        <section aria-label={pick(COPY.channel)} className={panelClass(index === 4)}>
          <p className="font-mono text-[12px] tracking-[0.18em] text-paper-dim uppercase">{pick(COPY.channel)}</p>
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
          <p className="mt-2 text-[12.5px] leading-snug text-paper-dim">
            {channel === 'tapped' ? pick(COPY.channelTappedHint) : pick(COPY.channelSecureHint)}
          </p>
        </section>
      </div>

      {channel === 'tapped' ? (
        <section aria-label={pick(COPY.eveTitle)} className={panelClass(index === 4)}>
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[12px] tracking-[0.18em] text-copper-soft uppercase">
              {pick(COPY.eveTitle)}
            </p>
            <StatusPill tone="bad">{pick(COPY.evePill)}</StatusPill>
          </div>
          <p className="mt-2 text-[12.5px] leading-snug text-paper-dim">
            {pick(COPY.eveCipherLabel)}
            <span className="font-mono break-all text-paper">{ciphertext || '—'}</span>
          </p>
          <p className="mt-1 text-[12.5px] leading-snug text-paper-dim">
            {pick(COPY.eveKeyLabel)}
            <span className="font-mono text-paper">+{shift}</span> · {pick(COPY.eveKeyNote)}
          </p>
          <p className="mt-1 text-[12.5px] leading-snug text-paper-dim">{pick(COPY.eveNoKey)}</p>
          <details className="mt-2">
            <summary className="cursor-pointer font-mono text-[12.5px] text-cyan">{pick(COPY.trialSummary)}</summary>
            <div className="mt-2 flex flex-wrap items-center gap-1">
              <span className="mr-1 font-mono text-[12px] tracking-[0.14em] text-paper-dim uppercase">
                {pick(COPY.trialLabel)}
              </span>
              {CAESAR_KEYS.map((candidate) => (
                <button
                  key={candidate}
                  type="button"
                  aria-pressed={trial === candidate}
                  aria-label={`${pick(COPY.trialLabel)} ${candidate}`}
                  onClick={() => patch({ trial: candidate })}
                  className={cn(
                    'grid h-6 min-w-6 place-items-center rounded font-mono text-[12px] tabular-nums transition-colors motion-reduce:transition-none',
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
              <p className="mt-2 font-mono text-[12.5px] leading-snug break-all text-paper-dim">
                <span className="text-cyan">{trial}</span> → {trialText.slice(0, 32)}
                {trialText.length > 32 ? '…' : ''}{' '}
                <span className={trialMatches && letters > 0 ? 'text-copper-soft' : 'text-paper-dim'}>
                  {letters === 0 ? pick(COPY.trialFlat) : trialMatches ? pick(COPY.trialMatch) : pick(COPY.trialMiss)}
                </span>
              </p>
            ) : null}
          </details>
          <p className="mt-2 text-[12.5px] leading-snug text-paper-dim">{pick(COPY.aesCompare)}</p>
        </section>
      ) : null}

      {index === STEPS.length - 1 ? (
        <div className="rounded-lg border border-copper/70 bg-copper/10 p-4 transition-colors duration-200 motion-reduce:transition-none">
          <p className="font-mono text-[12px] tracking-[0.18em] text-copper uppercase">{pick(COPY.knotTitle)}</p>
          <p className="mt-1 text-[15px] leading-snug text-paper">{pick(COPY.knot)}</p>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" onClick={() => patch({ display: 'cipher' })} disabled={text.length === 0}>
          {pick(COPY.encrypt)}
        </Button>
        <Button onClick={() => patch({ display: 'plain' })} disabled={text.length === 0}>
          {pick(COPY.decrypt)}
        </Button>
        <p className="text-[12.5px] text-paper-dim tabular-nums sm:ml-auto" aria-live="polite">
          {statusText}
        </p>
      </div>

      <StepControls playback={playback} announce={step.label[locale]} />

      <p className="text-[15.5px] leading-[1.7] text-paper-dim">{pick(step.detail)}</p>
    </div>
  );
}
