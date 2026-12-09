import type { GlossaryEntry } from './types';

/**
 * Terms are grouped in reading order: the ideas chapter 1–2 rely on come first,
 * then the DH/RSA machinery, then the web-scale pieces from chapter 5 and 6.
 */
export const glossary: GlossaryEntry[] = [
  {
    id: 'asymmetric-encryption',
    term: { zh: '非对称加密', en: 'asymmetric encryption' },
    alias: { zh: '公钥密码', en: 'public-key cryptography' },
    definition: {
      zh: '用一对钥匙：公钥可以公开，私钥只在自己手里。它解决的不是「加密更快」，而是「两个没见过面的人如何在公开信道上建立信任」。',
      en: 'A pair of keys: one public, one private. It is not about encrypting faster; it is about two strangers establishing trust over an open channel.',
    },
  },
  {
    id: 'public-key',
    term: { zh: '公钥', en: 'public key' },
    alias: { zh: '公开密钥', en: 'public half of a key pair' },
    definition: {
      zh: '可以公开分发的密钥，用来上锁或验证签名。它和私钥由同一次密钥生成产生，但无法从公钥反推出私钥。',
      en: 'A key meant to be shared: it locks messages or verifies signatures. It is generated alongside the private key and cannot be turned back into one.',
    },
  },
  {
    id: 'private-key',
    term: { zh: '私钥', en: 'private key' },
    alias: { zh: '私密密钥', en: 'private half of a key pair' },
    definition: {
      zh: '只保存在持有者手里的密钥，用来开锁或生成签名。私钥一旦泄露，等于把身份交了出去。',
      en: 'The key that stays with its owner: it opens messages or produces signatures. Leaking it hands over your identity.',
    },
  },
  {
    id: 'symmetric-encryption',
    term: { zh: '对称加密', en: 'symmetric encryption' },
    alias: { zh: '共享密钥加密', en: 'shared-key encryption' },
    definition: {
      zh: '加密和解密使用同一把密钥，速度快，适合处理大量数据。AES 与 ChaCha20 是今天的常用算法；它们和「位移」这类教具的共同点只有「共用一把钥匙」。',
      en: 'One key both locks and unlocks. Fast, and the right tool for bulk data; AES and ChaCha20 are the common choices, and the only thing they share with letter-shifting toys is the single key.',
    },
  },
  {
    id: 'key-space',
    term: { zh: '钥匙空间', en: 'key space' },
    alias: { zh: '密钥空间', en: 'keyspace' },
    definition: {
      zh: '一种密码所有可能钥匙的集合。凯撒位移只有 25 把钥匙，AES-256 有 2²⁵⁶ 把。空间越大，穷举越不可行，安全强度就越高。',
      en: 'The set of all keys a cipher accepts. A Caesar cipher has 25, AES-256 has 2²⁵⁶. The larger the space, the less feasible brute force becomes — that is where security strength comes from.',
    },
  },
  {
    id: 'caesar-cipher',
    term: { zh: '凯撒位移', en: 'Caesar cipher' },
    alias: { zh: '凯撒密码', en: 'shift cipher' },
    definition: {
      zh: '把每个字母按固定位数平移的替换密码，只有 25 把钥匙。今天毫无安全性，本站只用它演示「钥匙、变换、穷举」三个零件。',
      en: 'A substitution cipher that shifts every letter by a fixed amount, with only 25 keys. It has no security today; this site uses it purely to show how key, transformation and brute force fit together.',
    },
  },
  {
    id: 'modular-arithmetic',
    term: { zh: '模运算', en: 'modular arithmetic' },
    alias: { zh: '同余算术', en: 'clock arithmetic' },
    definition: {
      zh: '只保留除法余数的算术，像钟表到点绕回。密码学用大质数作模数，结果永远落在 0 到 p−1 之间。',
      en: 'Arithmetic that keeps only the remainder, so numbers wrap around like a clock. Cryptography uses a large prime as the modulus.',
    },
  },
  {
    id: 'one-way-function',
    term: { zh: '单向函数', en: 'one-way function' },
    definition: {
      zh: '正向计算容易、反向求解极难的函数。所有公钥密码都建立在某种被广泛相信是单向的运算上。',
      en: 'A function that is cheap to compute forward and extremely expensive to invert. Every public-key system is built on one.',
    },
  },
  {
    id: 'discrete-logarithm',
    term: { zh: '离散对数', en: 'discrete logarithm' },
    definition: {
      zh: '已知 g 和 g 的 x 次方除以 p 的余数，反过来求 x 的问题。参数合适时没有已知的高效解法。',
      en: 'Given g and the remainder of g^x modulo p, recover x. With good parameters no efficient method is known.',
    },
  },
  {
    id: 'square-and-multiply',
    term: { zh: '平方-乘算法', en: 'square-and-multiply' },
    alias: { zh: '快速幂', en: 'exponentiation by squaring' },
    definition: {
      zh: '计算模幂的方法：按指数的二进制位反复平方，遇到 1 再乘一次底数，乘法次数降到指数位数的量级。',
      en: 'A method for modular powers: square repeatedly along the bits of the exponent, multiply by the base at each 1. Cost tracks bit length.',
    },
  },
  {
    id: 'key-exchange',
    term: { zh: '密钥交换', en: 'key exchange' },
    definition: {
      zh: '让双方在公开信道上各自算出同一个会话密钥的协议。Diffie–Hellman 与 ECDHE 都属于这一类。',
      en: 'A protocol that lets two parties derive the same session key over a public channel. Diffie–Hellman and ECDHE are examples.',
    },
  },
  {
    id: 'authentication',
    term: { zh: '身份认证', en: 'authentication' },
    alias: { zh: '认证', en: 'auth' },
    definition: {
      zh: '确认对面确实是谁，而不只是确认消息没被改。证书与签名负责这件事，DH 本身不提供。',
      en: 'Proving who is on the other end, not just that a message is intact. Certificates and signatures do this; Diffie–Hellman on its own does not.',
    },
  },
  {
    id: 'man-in-the-middle',
    term: { zh: '中间人攻击', en: 'man-in-the-middle attack' },
    alias: { zh: 'MITM', en: 'MITM' },
    definition: {
      zh: '攻击者在两人之间转发并替换消息，让双方都以为在直接对话。公钥加密挡不住它，必须靠认证。',
      en: 'An attacker relays and swaps messages between two parties who each believe they talk directly. Public-key encryption alone cannot stop it; authentication can.',
    },
  },
  {
    id: 'security-strength',
    term: { zh: '安全强度', en: 'security strength' },
    alias: { zh: '强度', en: 'bits of security' },
    definition: {
      zh: '按「攻破它需要多少操作」衡量的强度，以比特表示，不等于密钥长度。RSA-2048 大约是 112 bit。',
      en: 'Strength measured by the work needed to break a scheme, in bits. It is not key length: RSA-2048 is about 112 bits.',
    },
  },
  {
    id: 'digital-signature',
    term: { zh: '数字签名', en: 'digital signature' },
    definition: {
      zh: '用私钥对消息摘要生成的值，任何人都能用公钥验证来源与完整性。它不隐藏内容，只证明来源。',
      en: 'A value produced from a message digest with the private key, verifiable by anyone with the public key. It proves origin, not secrecy.',
    },
  },
  {
    id: 'certificate',
    term: { zh: '证书', en: 'certificate' },
    definition: {
      zh: '由 CA 签名的数据结构，把域名或身份与一把公钥绑定。TLS 的信任链就是由一张张证书串起来的。',
      en: 'A CA-signed structure binding a domain or identity to a public key. Chains of certificates carry TLS trust.',
    },
  },
  {
    id: 'ca',
    term: { zh: '证书颁发机构', en: 'certificate authority' },
    alias: { zh: '认证机构', en: 'CA' },
    definition: {
      zh: '受信任的第三方，用自己的私钥为证书签名。根 CA 的私钥是整套信任体系的根，一旦失守影响全局。',
      en: 'A trusted third party that signs certificates with its own private key. A root CA key is the foundation of the whole system.',
    },
  },
  {
    id: 'tls',
    term: { zh: 'TLS', en: 'TLS' },
    alias: { zh: '传输层安全协议', en: 'Transport Layer Security' },
    definition: {
      zh: '保护网络连接的协议族。TLS 1.3 用 ECDHE 协商会话密钥，用证书认证身份，再用对称算法加密数据。',
      en: 'The protocol family behind HTTPS. TLS 1.3 negotiates a session key with ECDHE, authenticates with certificates, then encrypts with symmetric ciphers.',
    },
  },
  {
    id: 'forward-secrecy',
    term: { zh: '前向保密', en: 'forward secrecy' },
    definition: {
      zh: '每次会话使用临时密钥，长期私钥日后泄露，也解不开过去录下的流量。',
      en: 'Each session uses a throwaway key, so a later leak of the long-term private key cannot open traffic recorded earlier.',
    },
  },
  {
    id: 'post-quantum',
    term: { zh: '后量子密码', en: 'post-quantum cryptography' },
    definition: {
      zh: '能抵抗量子计算机攻击的密码算法。NIST 于 2024 年 8 月定稿 FIPS 203、204、205，分别用于密钥封装与两类签名。',
      en: 'Cryptography designed to resist quantum attacks. NIST finalised FIPS 203, 204 and 205 in August 2024 for key encapsulation and two signature schemes.',
    },
  },
];

export default glossary;
