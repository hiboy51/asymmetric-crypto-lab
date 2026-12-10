import { truncateMiddle } from '../../lib/format';
import type { L10n } from '../../lib/types';

export type Attack = 'none' | 'mitm' | 'expired';

export const ATTACKS: { id: Attack; label: L10n }[] = [
  { id: 'none', label: { zh: '正常', en: 'Normal' } },
  { id: 'mitm', label: { zh: '中间人', en: 'Forged cert' } },
  { id: 'expired', label: { zh: '证书过期', en: 'Expired' } },
];

export type StepId = 'hello' | 'key' | 'cert' | 'finished' | 'data' | 'leak';
export type WireDirection = 'right' | 'left' | 'both';

export interface StepMeta {
  id: StepId;
  short: L10n;
  label: L10n;
  /** Whether the message on this step travels inside the encrypted channel. */
  encrypted: boolean;
  direction: WireDirection;
}

export const STEPS: StepMeta[] = [
  {
    id: 'hello',
    short: { zh: '问候', en: 'Hello' },
    label: { zh: 'ClientHello + key_share', en: 'ClientHello + key_share' },
    encrypted: false,
    direction: 'right',
  },
  {
    id: 'key',
    short: { zh: '密钥', en: 'Key' },
    label: { zh: 'ServerHello + key_share', en: 'ServerHello + key_share' },
    encrypted: false,
    direction: 'left',
  },
  {
    id: 'cert',
    short: { zh: '证书', en: 'Cert' },
    label: { zh: '证书 + 签名', en: 'Certificate + signature' },
    encrypted: true,
    direction: 'left',
  },
  {
    id: 'finished',
    short: { zh: '完成', en: 'Finished' },
    label: { zh: 'Finished', en: 'Finished' },
    encrypted: true,
    direction: 'both',
  },
  {
    id: 'data',
    short: { zh: '数据', en: 'Data' },
    label: { zh: '应用数据', en: 'Application data' },
    encrypted: true,
    direction: 'both',
  },
  {
    id: 'leak',
    short: { zh: '泄露', en: 'Leak' },
    label: { zh: '服务器私钥泄露之后', en: 'After the server key leaks' },
    encrypted: true,
    direction: 'both',
  },
];

export interface MessageRow {
  label: L10n;
  value: string;
  highlight?: boolean;
}

export interface LaneCopy {
  title: L10n;
  tag: L10n;
  rows: MessageRow[];
  note?: L10n;
}

/* Fixed transcripts. Nothing is computed: the point is which value is visible
 * on the wire at which moment, so every number here is a display constant. */
const CLIENT_RANDOM = '3f9a71c40e5bd28aa61f03c9e74b2d51';
const SERVER_RANDOM = 'b84e02d7c19a6f3e05d7b41c8a92e6f0';
const CLIENT_SHARE = '9c1f4a7e2b8d05c3fb6a90e41d7c2a58b03f6e94a17d5c82e6f0b3947a2d8c61';
const SERVER_SHARE = 'f17b3d0c95e2a6481b7c0d93a5e84f26c0b719d3e4a8f5026c9d1b7e304a85f2';
const SHARED_SECRET = '5e8b0d41c7a92f63e0b7d14c8a5f92e3b6d0471f9c28a5e60d3b7f14c9a82e05';
const SESSION_KEY = '7d2c4e19a8f36b05d1e0934c2f8b7a56';
const CLIENT_VERIFY = 'a41c9e7d3b6205f8d1e4a97c2b6d05e3';
const SERVER_VERIFY = '0b9d5c2e8a17f346d05b9e7c1a4f82d6';
const CERT_SIG =
  '3045022100c4a9f17e3b62d8059a1c7e4f2b836d05e9a7c14f6b2d0938e5c7a1f04b6d92e8022061d8b34f7a09c5e2f6b1d804a3c79e5f2a8d6401b7c39e5f0a2d8b471c6e93f5';
const APP_CIPHER = 'a3f19c72e0b5d84a61c0f3e79d2b58a4c1e60d97b3f8215a';

const SEND: L10n = { zh: '发送', en: 'Send' };
const RECEIVE: L10n = { zh: '接收', en: 'Receive' };
const COMPUTE: L10n = { zh: '计算', en: 'Compute' };

export const HELLO_LANES: { client: LaneCopy; server: LaneCopy } = {
  client: {
    title: { zh: 'ClientHello', en: 'ClientHello' },
    tag: SEND,
    rows: [
      {
        label: { zh: '客户端随机数', en: 'client random' },
        value: truncateMiddle(CLIENT_RANDOM, 20),
      },
      {
        label: { zh: 'key_share · 公钥', en: 'key_share · public key' },
        value: `X25519 · ${truncateMiddle(CLIENT_SHARE, 16)}`,
      },
    ],
  },
  server: {
    title: { zh: '收到 ClientHello', en: 'ClientHello received' },
    tag: RECEIVE,
    rows: [
      {
        label: { zh: '客户端随机数', en: 'client random' },
        value: truncateMiddle(CLIENT_RANDOM, 16),
      },
      {
        label: { zh: '客户端公钥', en: 'client public key' },
        value: `X25519 · ${truncateMiddle(CLIENT_SHARE, 14)}`,
      },
    ],
  },
};

export const KEY_LANES: { client: LaneCopy; server: LaneCopy } = {
  client: {
    title: { zh: '派生会话密钥', en: 'Derive session key' },
    tag: COMPUTE,
    rows: [
      {
        label: { zh: 'ECDHE 共享秘密', en: 'ECDHE shared secret' },
        value: truncateMiddle(SHARED_SECRET, 20),
        highlight: true,
      },
      {
        label: { zh: 'HKDF 派生', en: 'HKDF derive' },
        value: 'HKDF-SHA256 · 32 B',
      },
    ],
    note: {
      zh: '会话密钥由它派生，密钥本身不经过网络。',
      en: 'The session key is derived from it; the key itself never crosses the wire.',
    },
  },
  server: {
    title: { zh: 'ServerHello', en: 'ServerHello' },
    tag: SEND,
    rows: [
      {
        label: { zh: '服务端随机数', en: 'server random' },
        value: truncateMiddle(SERVER_RANDOM, 20),
      },
      {
        label: { zh: 'key_share · 公钥', en: 'key_share · public key' },
        value: `X25519 · ${truncateMiddle(SERVER_SHARE, 16)}`,
      },
    ],
  },
};

export const FINISHED_LANES: { client: LaneCopy; server: LaneCopy } = {
  client: {
    title: { zh: 'Finished', en: 'Finished' },
    tag: SEND,
    rows: [
      {
        label: { zh: 'verify_data · 客户端', en: 'verify_data · client' },
        value: truncateMiddle(CLIENT_VERIFY, 20),
      },
      {
        label: { zh: '加密密钥', en: 'encryption key' },
        value: 'client_handshake_key',
      },
    ],
  },
  server: {
    title: { zh: 'Finished', en: 'Finished' },
    tag: SEND,
    rows: [
      {
        label: { zh: 'verify_data · 服务端', en: 'verify_data · server' },
        value: truncateMiddle(SERVER_VERIFY, 20),
      },
      {
        label: { zh: '加密密钥', en: 'encryption key' },
        value: 'server_handshake_key',
      },
    ],
  },
};

export const LEAK_LANES: { client: LaneCopy; server: LaneCopy } = {
  client: {
    title: { zh: '旧连接', en: 'Past connection' },
    tag: { zh: '已结束', en: 'closed' },
    rows: [
      { label: { zh: '会话密钥', en: 'session key' }, value: '已随连接销毁' },
      { label: { zh: '录下的流量', en: 'captured traffic' }, value: '仍是密文' },
    ],
    note: {
      zh: '会话密钥用完即弃，硬盘上没有副本。',
      en: 'The session key was discarded; no copy was ever written to disk.',
    },
  },
  server: {
    title: { zh: '服务器', en: 'Server' },
    tag: { zh: '被拖库', en: 'breached' },
    rows: [
      { label: { zh: '长期私钥', en: 'long-term key' }, value: '已泄露' },
      { label: { zh: '旧会话密钥', en: 'old session key' }, value: '从未保存' },
    ],
    note: {
      zh: '拿到长期私钥，也开不了昨天的会话。',
      en: 'The long-term key does not reopen yesterday’s session.',
    },
  },
};

export const DATA_LANES: { client: LaneCopy; server: LaneCopy } = {
  client: {
    title: { zh: 'HTTP 请求', en: 'HTTP request' },
    tag: SEND,
    rows: [
      {
        label: { zh: '明文 · 本机', en: 'plaintext · local' },
        value: 'GET /account HTTP/1.1',
      },
      {
        label: { zh: '线路上的密文', en: 'ciphertext on the wire' },
        value: truncateMiddle(APP_CIPHER, 20),
      },
    ],
  },
  server: {
    title: { zh: '解密后', en: 'After decryption' },
    tag: RECEIVE,
    rows: [
      { label: { zh: '请求', en: 'request' }, value: 'GET /account' },
      { label: { zh: '响应', en: 'response' }, value: '200 OK · text/html' },
    ],
  },
};

export const SESSION_KEY_PREVIEW = truncateMiddle(SESSION_KEY, 24);
export const CERT_SIG_PREVIEW = truncateMiddle(CERT_SIG, 34);

export interface Certificate {
  domain: string;
  ca: L10n;
  validity: string;
  key: L10n;
  domainOk: boolean;
  chainOk: boolean;
  validityOk: boolean;
}

const TRUSTED_CA: L10n = { zh: 'Example Trust CA G2', en: 'Example Trust CA G2' };
const P256: L10n = { zh: 'ECDSA P-256', en: 'ECDSA P-256' };

export const CERTS: Record<Attack, Certificate> = {
  none: {
    domain: 'bank.example',
    ca: TRUSTED_CA,
    validity: '2026-01-01 → 2027-01-01',
    key: P256,
    domainOk: true,
    chainOk: true,
    validityOk: true,
  },
  mitm: {
    domain: 'bank-examp1e.com',
    ca: { zh: '自签名 · 无父证书', en: 'Self-signed · no parent' },
    validity: '2026-01-01 → 2027-01-01',
    key: { zh: 'RSA-2048', en: 'RSA-2048' },
    domainOk: false,
    chainOk: false,
    validityOk: true,
  },
  expired: {
    domain: 'bank.example',
    ca: TRUSTED_CA,
    validity: '2024-03-01 → 2025-03-01',
    key: P256,
    domainOk: true,
    chainOk: true,
    validityOk: false,
  },
};

export interface CertCheck {
  id: 'domain' | 'chain' | 'validity';
  label: L10n;
  ok: boolean;
}

export function certChecks(attack: Attack): CertCheck[] {
  const cert = CERTS[attack];
  return [
    { id: 'domain', label: { zh: '域名匹配', en: 'Domain matches' }, ok: cert.domainOk },
    { id: 'chain', label: { zh: '签名链', en: 'Signature chain' }, ok: cert.chainOk },
    { id: 'validity', label: { zh: '有效期', en: 'Validity' }, ok: cert.validityOk },
  ];
}

export function certReason(attack: Attack): L10n | null {
  if (attack === 'mitm') {
    return {
      zh: '自签名，且域名是 bank-examp1e.com',
      en: 'Self-signed, and the name is bank-examp1e.com',
    };
  }
  if (attack === 'expired') {
    return {
      zh: '证书在 2025-03-01 到期',
      en: 'Certificate expired on 2025-03-01',
    };
  }
  return null;
}

export const ABORT_CALLOUT: L10n = {
  zh: '客户端拒绝证书后会发出告警并关闭连接。Finished 不会发送，应用数据也不会出现，地址栏不会亮起小锁。',
  en: 'After rejecting the certificate the client sends an alert and closes the connection. No Finished, no application data, and the padlock never appears.',
};

export const STEP_DETAILS: L10n[] = [
  {
    zh: '客户端先送出随机数和 ECDHE 公钥。两者都可以被旁观者看到——公钥不是秘密，但只有持有配对私钥的一方，才能和它算出同一个共享秘密。',
    en: 'The client sends a random value and its ECDHE public key. Both are visible to an observer: a public key is not a secret, but only the party holding the matching private key can derive the same shared secret from it.',
  },
  {
    zh: '服务端回以自己的随机数和 ECDHE 公钥。双方各用「自己的私钥 + 对方的公钥」得到同一个共享秘密，再经 HKDF 派生会话密钥——密钥本身从不上线路。ServerHello 是明文，之后握手消息开始加密。',
    en: 'The server answers with its own random value and ECDHE public key. Each side combines its private key with the other public key to reach the same shared secret, then HKDF derives the session key. The key itself never crosses the wire. ServerHello is still plaintext; everything after it is encrypted.',
  },
  {
    zh: '服务端出示证书，并用私钥对握手摘要签名。客户端用证书里的公钥验证签名，再逐项检查域名、签名链与有效期——三项全过，才确认对面就是 bank.example。',
    en: 'The server presents its certificate and signs the handshake digest with its private key. The client verifies that signature with the certificate key, then checks the domain, the chain of trust and the validity window. All three must pass before it trusts that the peer is bank.example.',
  },
  {
    zh: '双方用会话密钥加密一段校验值（Finished），它覆盖前面所有握手消息。任何一条被改过，校验值都对不上，握手只能重来。',
    en: 'Both sides encrypt a checksum (Finished) with the session key. It covers every handshake message so far: if any one of them was altered, the checksum will not match and the handshake must restart.',
  },
  {
    zh: '握手完成，HTTP 请求在对称加密的信道里传输。两端看到明文，线路上只有密文；非对称运算只在开头用了一次。',
    en: 'The handshake is done and the HTTP request travels through a symmetric channel. Plaintext at both ends, ciphertext on the wire; the expensive public-key maths happened once, at the start.',
  },
  {
    zh: '服务器的长期私钥泄露了。攻击者拿到它，也解不开已经结束的会话：ECDHE 的会话密钥用完即弃，从未保存。这就是前向保密——一次泄露只影响未来的连接，不追溯过去。',
    en: 'The server’s long-term private key has leaked. Even so, the attacker cannot open sessions that have already ended: the ECDHE session key was discarded and never stored. This is forward secrecy — one breach does not travel back in time.',
  },
];

const CERT_MITM_DETAIL: L10n = {
  zh: '浏览器断开连接：证书域名是 bank-examp1e.com，不是请求的 bank.example，而且是自签名、无法上溯到可信根。域名不匹配、签名链不可信，握手停在第 3 步。',
  en: 'The browser disconnects: the certificate names bank-examp1e.com instead of bank.example, and it is self-signed, so the chain never reaches a trusted root.',
};

const CERT_EXPIRED_DETAIL: L10n = {
  zh: '浏览器断开连接：域名与签名链都正常，但证书有效期在 2025-03-01 结束，浏览器把过期证书当作不可信。私钥可能已经疏于管理。',
  en: 'The browser disconnects: the domain and chain are fine, but the certificate expired on 2025-03-01. An expired certificate is treated as untrusted.',
};

const ABORT_DETAIL: L10n = {
  zh: '这一步不会发生：客户端在第 3 步已经发出 alert 42（bad_certificate）并关闭连接。没有 Finished，也没有应用数据，地址栏不会出现小锁。',
  en: 'This step never happens: the client already sent alert 42 (bad_certificate) at step 3 and closed the connection. No Finished, no application data, and no padlock in the address bar.',
};

export function detailFor(index: number, attack: Attack): L10n {
  if (attack !== 'none' && index >= 3) return ABORT_DETAIL;
  if (index === 2) {
    if (attack === 'mitm') return CERT_MITM_DETAIL;
    if (attack === 'expired') return CERT_EXPIRED_DETAIL;
  }
  return STEP_DETAILS[index] ?? STEP_DETAILS[0]!;
}
