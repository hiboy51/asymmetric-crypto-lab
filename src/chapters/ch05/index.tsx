import { useState } from 'react';
import { useLocale } from '../../i18n';
import { useDemoPlayback } from '../../lib/demo';
import { cn } from '../../lib/cn';
import type { L10n } from '../../lib/types';
import { Button } from '../../components/ui/Button';
import { Callout } from '../../components/ui/Callout';
import { CompareColumn, NumberBoard } from '../../components/ui/NumberBoard';
import { StatusPill } from '../../components/ui/StatusPill';
import { StepControls } from '../../components/ui/StepControls';
import {
  ABORT_CALLOUT,
  ATTACKS,
  CERTS,
  CERT_SIG_PREVIEW,
  DATA_LANES,
  FINISHED_LANES,
  LEAK_LANES,
  HELLO_LANES,
  KEY_LANES,
  SESSION_KEY_PREVIEW,
  STEPS,
  certChecks,
  certReason,
  detailFor,
  type Attack,
  type CertCheck,
  type LaneCopy,
  type MessageRow,
  type StepId,
  type WireDirection,
} from './data';

const CLIENT_ROLE: L10n = { zh: '浏览器 · 校验方', en: 'Browser · verifier' };
const SERVER_ROLE: L10n = { zh: 'bank.example · 服务器', en: 'bank.example · server' };
const MITM_ROLE: L10n = { zh: '中间人 · 冒充 bank.example', en: 'MITM · posing as bank.example' };

const PASS: L10n = { zh: '通过', en: 'pass' };
const FAIL: L10n = { zh: '失败', en: 'fail' };

const CERT_LABELS: Record<'domain' | 'ca' | 'validity' | 'key', L10n> = {
  domain: { zh: '域名', en: 'Domain' },
  ca: { zh: '签发 CA', en: 'Issuer CA' },
  validity: { zh: '有效期', en: 'Validity' },
  key: { zh: '公钥算法', en: 'Key algorithm' },
};

const LANE_COPY: Record<Exclude<StepId, 'cert'>, { client: LaneCopy; server: LaneCopy }> = {
  hello: HELLO_LANES,
  key: KEY_LANES,
  finished: FINISHED_LANES,
  data: DATA_LANES,
  leak: LEAK_LANES,
};

type AddressState = 'pending' | 'secure' | 'broken';

function LockIcon({ open, className }: { open: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn('shrink-0', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="4.5" y="10.5" width="15" height="9.5" rx="2" />
      <path d={open ? 'M8 10.5V7.6a4 4 0 0 1 7.6-1.8' : 'M8 10.5V7.5a4 4 0 0 1 8 0v3'} />
      <circle cx="12" cy="15.2" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** The padlock in the address bar is the exit of the whole chain. */
function AddressBar({ state }: { state: AddressState }) {
  const { pick } = useLocale();
  const tone = state === 'secure' ? 'ok' : state === 'broken' ? 'bad' : 'idle';
  const text =
    state === 'secure'
      ? pick({ zh: '安全', en: 'Secure' })
      : state === 'broken'
        ? pick({ zh: '已断开', en: 'Disconnected' })
        : pick({ zh: '握手中', en: 'Handshaking' });

  return (
    <div className="flex min-w-0 flex-1 items-center gap-2 rounded-md border border-white/10 bg-ink-950/60 px-3 py-2">
      <LockIcon
        open={state !== 'secure'}
        className={cn(
          'h-4 w-4',
          state === 'secure' ? 'text-cyan' : state === 'broken' ? 'text-copper-soft' : 'text-paper-dim',
        )}
      />
      <span className="min-w-0 flex-1 truncate font-mono text-xs text-paper">https://bank.example</span>
      <StatusPill tone={tone}>{text}</StatusPill>
    </div>
  );
}

function Timeline({
  index,
  failed,
  onSelect,
}: {
  index: number;
  failed: boolean;
  onSelect: (index: number) => void;
}) {
  const { pick } = useLocale();
  const failedStep = failed ? 2 : -1;

  return (
    <ol className="grid grid-cols-6 gap-1.5" aria-label={pick({ zh: '握手时间线', en: 'Handshake timeline' })}>
      {STEPS.map((step, i) => {
        const active = i === index;
        const isFailed = i === failedStep;
        return (
          <li key={step.id}>
            <button
              type="button"
              onClick={() => onSelect(i)}
              aria-current={active ? 'step' : undefined}
              className={cn(
                'w-full rounded-md border px-1.5 py-1.5 text-left transition-colors motion-reduce:transition-none',
                active
                  ? 'border-copper bg-copper/10 text-paper'
                  : isFailed
                    ? 'border-copper/40 bg-ink-900/40 text-copper-soft hover:border-copper/60'
                    : 'border-white/10 bg-ink-900/40 text-paper-dim hover:border-white/25 hover:text-paper',
              )}
            >
              <span className="flex items-center justify-between font-mono text-[12px] tracking-[0.08em] tabular-nums">
                <span>{String(i + 1).padStart(2, '0')}</span>
                {isFailed ? (
                  <span aria-hidden="true" className="text-copper-soft">
                    ✕
                  </span>
                ) : null}
              </span>
              <span className="mt-0.5 block truncate text-[12px] leading-tight">{pick(step.short)}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

const ARROWS: Record<WireDirection, { desktop: string; mobile: string }> = {
  right: { desktop: '→', mobile: '↓' },
  left: { desktop: '←', mobile: '↑' },
  both: { desktop: '↔', mobile: '↕' },
};

/** The middle of the timeline: direction of the message, and whether it is sealed. */
function Wire({ encrypted, direction }: { encrypted: boolean; direction: WireDirection }) {
  const { pick } = useLocale();
  const label = encrypted ? pick({ zh: '已加密', en: 'Encrypted' }) : pick({ zh: '明文', en: 'Plaintext' });
  const tone = encrypted ? 'text-cyan' : 'text-paper-dim';
  const line = encrypted ? 'bg-cyan/40' : 'bg-white/15';

  return (
    <>
      <div className="flex items-center justify-center gap-2 sm:hidden">
        <LockIcon open={!encrypted} className={cn('h-5 w-5', tone)} />
        <span className={cn('font-mono text-[12px] tracking-[0.14em] uppercase', tone)}>{label}</span>
        <span aria-hidden="true" className="font-mono text-[15.5px] text-paper-dim">
          {ARROWS[direction].mobile}
        </span>
      </div>
      <div className="hidden w-20 flex-col items-center justify-center gap-1.5 sm:flex">
        <div className="flex w-full items-center gap-1">
          <span className={cn('h-px flex-1', line)} />
          <LockIcon open={!encrypted} className={cn('h-5 w-5', tone)} />
          <span className={cn('h-px flex-1', line)} />
          <span aria-hidden="true" className={cn('font-mono text-sm', tone)}>
            {ARROWS[direction].desktop}
          </span>
        </div>
        <span className={cn('font-mono text-[12px] tracking-[0.14em] uppercase', tone)}>{label}</span>
      </div>
    </>
  );
}

function MessageRowView({ row }: { row: MessageRow }) {
  const { pick } = useLocale();
  return (
    <div className={cn('rounded px-2 py-1.5', row.highlight ? 'bg-copper/10' : 'bg-ink-900/40')}>
      <dt className="font-mono text-[12px] tracking-[0.14em] text-paper-dim uppercase">{pick(row.label)}</dt>
      <dd className={cn('mt-0.5 font-mono text-[12.5px] break-all', row.highlight ? 'text-copper-soft' : 'text-paper')}>
        {row.value}
      </dd>
    </div>
  );
}

function MessageCard({ lane }: { lane: LaneCopy }) {
  const { pick } = useLocale();
  return (
    <div className="rounded-md border border-white/10 bg-ink-950/60 p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-[12px] tracking-[0.14em] text-paper uppercase">{pick(lane.title)}</p>
        <span className="shrink-0 font-mono text-[12px] tracking-[0.12em] text-paper-dim uppercase">
          {pick(lane.tag)}
        </span>
      </div>
      <dl className="mt-2 space-y-1.5">
        {lane.rows.map((row) => (
          <MessageRowView key={row.label.en} row={row} />
        ))}
      </dl>
      {lane.note ? (
        <p className="mt-2 border-t border-white/10 pt-2 text-[12px] leading-snug text-paper-dim">
          {pick(lane.note)}
        </p>
      ) : null}
    </div>
  );
}

function CertRow({ label, value, bad = false }: { label: L10n; value: string; bad?: boolean }) {
  const { pick } = useLocale();
  return (
    <div
      className={cn(
        'grid grid-cols-[4.5rem_minmax(0,1fr)] gap-2 rounded px-1 py-0.5 text-[12.5px] leading-snug',
        bad && 'bg-copper/10',
      )}
    >
      <dt className="text-paper-dim">{pick(label)}</dt>
      <dd className={cn('flex min-w-0 items-start gap-1 font-mono break-all', bad ? 'text-copper-soft' : 'text-paper')}>
        <span className="min-w-0">{value}</span>
        {bad ? (
          <span aria-hidden="true" className="shrink-0">
            ✕
          </span>
        ) : null}
      </dd>
    </div>
  );
}

function CertPresenter({ attack }: { attack: Attack }) {
  const { pick } = useLocale();
  const cert = CERTS[attack];

  return (
    <div className="rounded-md border border-white/10 bg-ink-950/60 p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-[12px] tracking-[0.14em] text-paper uppercase">Certificate</p>
        <span className="font-mono text-[12px] tracking-[0.12em] text-paper-dim uppercase">X.509</span>
      </div>
      <dl className="mt-2 space-y-1">
        <CertRow label={CERT_LABELS.domain} value={cert.domain} bad={!cert.domainOk} />
        <CertRow label={CERT_LABELS.ca} value={pick(cert.ca)} bad={!cert.chainOk} />
        <CertRow label={CERT_LABELS.validity} value={cert.validity} bad={!cert.validityOk} />
        <CertRow label={CERT_LABELS.key} value={pick(cert.key)} />
      </dl>
      <div className="mt-2 border-t border-white/10 pt-2">
        <p className="font-mono text-[12px] tracking-[0.14em] text-paper-dim uppercase">CertificateVerify</p>
        <p className="mt-0.5 font-mono text-[12px] break-all text-paper">sig = {CERT_SIG_PREVIEW}</p>
      </div>
    </div>
  );
}

function CheckRow({ check }: { check: CertCheck }) {
  const { pick } = useLocale();
  return (
    <li className="flex items-center justify-between gap-2 text-[12.5px]">
      <span className="flex min-w-0 items-center gap-1.5">
        <span aria-hidden="true" className={check.ok ? 'text-cyan' : 'text-copper-soft'}>
          {check.ok ? '✓' : '✕'}
        </span>
        <span className="text-paper-dim">{pick(check.label)}</span>
      </span>
      <span
        className={cn(
          'shrink-0 font-mono text-[12px] tracking-[0.12em] uppercase',
          check.ok ? 'text-cyan' : 'text-copper-soft',
        )}
      >
        {pick(check.ok ? PASS : FAIL)}
      </span>
    </li>
  );
}

function CertVerifier({ attack }: { attack: Attack }) {
  const { pick } = useLocale();
  const checks = certChecks(attack);
  const reason = certReason(attack);
  const ok = attack === 'none';

  return (
    <div className="rounded-md border border-white/10 bg-ink-950/60 p-3">
      <StatusPill tone={ok ? 'ok' : 'bad'}>
        {ok
          ? pick({ zh: '证书有效', en: 'Certificate valid' })
          : pick({ zh: '证书校验失败', en: 'Certificate check failed' })}
      </StatusPill>
      <ul className="mt-2 space-y-1">
        {checks.map((check) => (
          <CheckRow key={check.id} check={check} />
        ))}
      </ul>
      {reason ? (
        <p className="mt-2 border-t border-white/10 pt-2 text-[12.5px] leading-snug text-copper-soft">
          {pick(reason)}
        </p>
      ) : (
        <p className="mt-2 border-t border-white/10 pt-2 text-[12.5px] leading-snug text-paper-dim">
          {pick({ zh: '握手签名用证书公钥验签成功', en: 'Handshake signature verifies with the certificate key' })}
        </p>
      )}
    </div>
  );
}

export default function Demo() {
  const { locale, pick } = useLocale();
  const [attack, setAttack] = useState<Attack>('none');
  const playback = useDemoPlayback('ch05', STEPS.length);
  const step = STEPS[playback.index]!;

  const verified = playback.index >= 2;
  const certOk = attack === 'none';
  const aborted = !certOk && playback.index >= 3;
  const addressState: AddressState = !verified ? 'pending' : certOk ? 'secure' : 'broken';
  const lanes = step.id === 'cert' ? null : LANE_COPY[step.id];

  const clientTone = !certOk && step.id === 'cert' ? 'danger' : 'accent';
  const serverTone = attack === 'mitm' && step.id === 'cert' ? 'danger' : 'neutral';
  const serverRole = attack === 'mitm' && verified ? MITM_ROLE : SERVER_ROLE;

  const selectAttack = (next: Attack) => {
    setAttack(next);
    // Jump to the certificate step: that is where the difference shows up.
    if (next !== 'none' && playback.index !== 2) playback.go(2);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <AddressBar state={addressState} />
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[12px] tracking-[0.16em] text-paper-dim uppercase">
            {pick({ zh: '攻击模拟', en: 'Attack simulation' })}
          </span>
          <div
            role="group"
            aria-label={pick({ zh: '攻击模拟', en: 'Attack simulation' })}
            className="flex flex-wrap gap-1.5"
          >
            {ATTACKS.map((option) => {
              const active = attack === option.id;
              return (
                <Button
                  key={option.id}
                  size="sm"
                  variant={active ? 'primary' : 'ghost'}
                  aria-pressed={active}
                  onClick={() => selectAttack(option.id)}
                >
                  {pick(option.label)}
                </Button>
              );
            })}
          </div>
        </div>
      </div>

      <Timeline index={playback.index} failed={!certOk} onSelect={playback.go} />

      {aborted ? (
        <Callout tone="warn" title={pick({ zh: '握手在第 3 步中止', en: 'Handshake stopped at step 3' })}>
          <p>{pick(ABORT_CALLOUT)}</p>
          <p className="mt-1.5 font-mono text-[12.5px] text-copper-soft">alert 42 · bad_certificate</p>
        </Callout>
      ) : (
        <div className="space-y-3">
          <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-stretch sm:gap-3">
            <div className="min-w-0">
              <CompareColumn
                title={pick({ zh: '客户端', en: 'Client' })}
                role={pick(CLIENT_ROLE)}
                tone={clientTone}
              >
                {lanes ? <MessageCard lane={lanes.client} /> : <CertVerifier attack={attack} />}
              </CompareColumn>
            </div>

            <Wire encrypted={step.encrypted} direction={step.direction} />

            <div className="min-w-0">
              <CompareColumn
                title={pick({ zh: '服务端', en: 'Server' })}
                role={pick(serverRole)}
                tone={serverTone}
              >
                {lanes ? <MessageCard lane={lanes.server} /> : <CertPresenter attack={attack} />}
              </CompareColumn>
            </div>
          </div>

          {step.id === 'key' ? (
            <NumberBoard
              columns={2}
              items={[
                {
                  key: 'client-key',
                  label: pick({ zh: '客户端会话密钥', en: 'client session key' }),
                  value: SESSION_KEY_PREVIEW,
                  highlight: true,
                },
                {
                  key: 'server-key',
                  label: pick({ zh: '服务端会话密钥', en: 'server session key' }),
                  value: SESSION_KEY_PREVIEW,
                  highlight: true,
                },
              ]}
            />
          ) : null}
        </div>
      )}

      <StepControls playback={playback} announce={step.label[locale]} />

      <p className="text-[15.5px] leading-[1.7] text-paper-dim">{pick(detailFor(playback.index, attack))}</p>
    </div>
  );
}
