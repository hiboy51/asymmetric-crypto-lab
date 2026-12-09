import { useCallback, useEffect, useState } from 'react';
import { useLocale } from '../../i18n';
import { useDemoPlayback } from '../../lib/demo';
import { StepControls } from '../../components/ui/StepControls';
import { StatusPill } from '../../components/ui/StatusPill';
import { Button } from '../../components/ui/Button';
import { cn } from '../../lib/cn';

const STEPS = 5;

function toBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function hexFingerprint(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)]
    .slice(0, 8)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
}

export default function Demo() {
  const { locale, pick } = useLocale();
  const playback = useDemoPlayback('ch00', STEPS);
  const { index, go } = playback;

  const [text, setText] = useState(() =>
    locale === 'zh' ? '明天下午三点，老地方见。' : 'Meet me at the usual place, 3pm tomorrow.',
  );
  const [keys, setKeys] = useState<CryptoKeyPair | null>(null);
  const [fingerprint, setFingerprint] = useState('');
  const [cipher, setCipher] = useState('');
  const [restored, setRestored] = useState('');
  const [wrongKey, setWrongKey] = useState<'idle' | 'failed' | 'succeeded'>('idle');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function generate() {
      try {
        const pair = await crypto.subtle.generateKey(
          {
            name: 'RSA-OAEP',
            modulusLength: 2048,
            publicExponent: new Uint8Array([1, 0, 1]),
            hash: 'SHA-256',
          },
          true,
          ['encrypt', 'decrypt'],
        );
        const spki = await crypto.subtle.exportKey('spki', pair.publicKey);
        const digest = await crypto.subtle.digest('SHA-256', spki);
        if (cancelled) return;
        setKeys(pair);
        setFingerprint(hexFingerprint(digest));
      } catch {
        if (!cancelled) setError(pick({ zh: '当前环境不支持 WebCrypto。', en: 'WebCrypto is unavailable here.' }));
      }
    }
    void generate();
    return () => {
      cancelled = true;
    };
  }, []);

  const lock = useCallback(async () => {
    if (!keys || !text.trim()) return;
    setBusy(true);
    try {
      const bytes = new TextEncoder().encode(text.slice(0, 190));
      const encrypted = await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, keys.publicKey, bytes);
      setCipher(toBase64(encrypted));
      setRestored('');
      setWrongKey('idle');
      go(3);
    } catch {
      setError(pick({ zh: '加密失败：消息太长或环境不支持。', en: 'Encryption failed: message too long or unsupported.' }));
    } finally {
      setBusy(false);
    }
  }, [keys, text, go, pick]);

  const unlock = useCallback(async () => {
    if (!keys || !cipher) return;
    setBusy(true);
    try {
      const raw = Uint8Array.from(atob(cipher), (char) => char.charCodeAt(0));
      const plain = await crypto.subtle.decrypt({ name: 'RSA-OAEP' }, keys.privateKey, raw);
      setRestored(new TextDecoder().decode(plain));
      go(4);
    } catch {
      setError(pick({ zh: '解密失败。', en: 'Decryption failed.' }));
    } finally {
      setBusy(false);
    }
  }, [cipher, keys, go, pick]);

  const tryWrongKey = useCallback(async () => {
    if (!cipher) return;
    try {
      const other = await crypto.subtle.generateKey(
        { name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
        false,
        ['encrypt', 'decrypt'],
      );
      const raw = Uint8Array.from(atob(cipher), (char) => char.charCodeAt(0));
      await crypto.subtle.decrypt({ name: 'RSA-OAEP' }, other.privateKey, raw);
      setWrongKey('succeeded');
    } catch {
      setWrongKey('failed');
    }
  }, [cipher]);

  const stepTitles = [
    pick({ zh: '写一句话', en: 'Write a message' }),
    pick({ zh: '生成一对钥匙', en: 'Generate a key pair' }),
    pick({ zh: '用公钥上锁', en: 'Lock with the public key' }),
    pick({ zh: '密文走公开信道', en: 'Ciphertext crosses the open channel' }),
    pick({ zh: '用私钥开锁', en: 'Unlock with the private key' }),
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="font-mono text-[12px] tracking-[0.18em] text-paper-dim uppercase">
          {pick({ zh: '可操作演示', en: 'interactive' })}
        </p>
        {keys ? (
          <StatusPill tone="ok">{pick({ zh: '2048 位密钥就绪', en: '2048-bit keys ready' })}</StatusPill>
        ) : (
          <StatusPill tone="idle">{pick({ zh: '正在生成密钥…', en: 'Generating keys…' })}</StatusPill>
        )}
      </div>

      <ol className="space-y-2">
        {stepTitles.map((title, step) => {
          const active = index === step;
          const done = index > step;
          return (
            <li
              key={title}
              className={cn(
                'rounded-md border px-3 py-2 transition-colors motion-reduce:transition-none',
                active ? 'border-copper/70 bg-copper/10' : done ? 'border-white/10 bg-white/5' : 'border-white/10',
              )}
            >
              <p className="flex items-center gap-2 font-mono text-[12.5px] text-paper-dim">
                <span className={active ? 'text-copper' : 'text-paper-dim'}>{String(step + 1).padStart(2, '0')}</span>
                <span className={active ? 'text-paper' : 'text-paper-dim'}>{title}</span>
              </p>

              {step === 0 && active ? (
                <div className="mt-2">
                  <label htmlFor="hero-message" className="sr-only">
                    {pick({ zh: '要加密的一句话', en: 'Message to encrypt' })}
                  </label>
                  <input
                    id="hero-message"
                    value={text}
                    maxLength={190}
                    onChange={(event) => {
                      setText(event.target.value);
                      setCipher('');
                      setRestored('');
                      setWrongKey('idle');
                    }}
                    className="w-full rounded border border-white/15 bg-ink-950/60 px-3 py-2 text-sm text-paper outline-none focus:border-cyan/60"
                  />
                  <div className="mt-2 flex items-center justify-between">
                    <span className="font-mono text-[12px] text-paper-dim">{text.length} / 190</span>
                    <Button variant="primary" onClick={() => go(1)}>
                      {pick({ zh: '下一步', en: 'Next' })}
                    </Button>
                  </div>
                </div>
              ) : null}

              {step === 1 && active ? (
                <div className="mt-2 space-y-2">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <div className="rounded border border-cyan/40 bg-cyan/5 px-2 py-1.5">
                      <p className="font-mono text-[12px] text-cyan">{pick({ zh: '公钥 · 公开', en: 'Public key · shared' })}</p>
                      <p className="mt-1 font-mono text-[12.5px] break-all text-paper-dim">{fingerprint || '…'}</p>
                    </div>
                    <div className="rounded border border-white/15 bg-ink-950/60 px-2 py-1.5">
                      <p className="font-mono text-[12px] text-copper">{pick({ zh: '私钥 · 只在你手里', en: 'Private key · yours only' })}</p>
                      <p className="mt-1 font-mono text-[12.5px] text-paper-dim">••••••••••••••••</p>
                    </div>
                  </div>
                  <Button variant="primary" onClick={() => go(2)} disabled={!keys}>
                    {pick({ zh: '用公钥上锁', en: 'Lock with public key' })}
                  </Button>
                </div>
              ) : null}

              {step === 2 && active ? (
                <div className="mt-2">
                  <Button variant="primary" onClick={() => void lock()} disabled={busy || !keys || !text.trim()}>
                    {busy ? pick({ zh: '上锁中…', en: 'Locking…' }) : pick({ zh: '上锁', en: 'Lock' })}
                  </Button>
                  <p className="mt-2 text-xs text-paper-dim">
                    {pick({
                      zh: '只需要公钥。任何人都能锁，但没有人能打开。',
                      en: 'The public key alone is enough to lock. Locking is open to everyone; opening is not.',
                    })}
                  </p>
                </div>
              ) : null}

              {step === 3 && active ? (
                <div className="mt-2 space-y-2">
                  <p className="font-mono text-[12.5px] text-paper-dim break-all">
                    {cipher ? `${cipher.slice(0, 64)}…` : '…'}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusPill tone={cipher ? 'ok' : 'idle'}>
                      {cipher ? pick({ zh: '窃听者只看到这段乱码', en: 'An eavesdropper sees only this' }) : '…'}
                    </StatusPill>
                    <Button variant="primary" onClick={() => go(4)} disabled={!cipher}>
                      {pick({ zh: '送到收件人手里', en: 'Deliver it' })}
                    </Button>
                  </div>
                </div>
              ) : null}

              {step === 4 && active ? (
                <div className="mt-2 space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <Button variant="primary" onClick={() => void unlock()} disabled={busy || !cipher}>
                      {pick({ zh: '用私钥开锁', en: 'Unlock with private key' })}
                    </Button>
                    <Button variant="ghost" onClick={() => void tryWrongKey()} disabled={busy || !cipher}>
                      {pick({ zh: '换成别人的私钥试试', en: 'Try someone else’s private key' })}
                    </Button>
                  </div>
                  {restored ? (
                    <p className="rounded border border-emerald-400/40 bg-emerald-400/5 px-3 py-2 text-sm text-paper">
                      {restored}
                    </p>
                  ) : null}
                  {wrongKey === 'failed' ? (
                    <StatusPill tone="bad">
                      {pick({ zh: '解密失败：私钥不匹配', en: 'Decryption failed: wrong private key' })}
                    </StatusPill>
                  ) : null}
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>

      {error ? <p className="text-xs text-copper-soft">{error}</p> : null}

      <StepControls playback={playback} announce={stepTitles[index] ?? ''} showPlay={false} />
    </div>
  );
}
