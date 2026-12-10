import type { ChapterCopy } from './types';

const ch05: ChapterCopy = {
  id: 'ch05',
  number: '05',
  kicker: { zh: '第 05 章 · 签名与 TLS', en: 'Chapter 05 · Signatures and TLS' },
  title: {
    zh: '从一把锁，到整个互联网',
    en: 'From one lock to the whole web',
  },
  lede: {
    zh: '签名说清了「是谁发的」，证书说清了「凭什么相信这把钥匙」，TLS 把它们和对称加密拼成一次完整的对话。你每天点开的小锁标，就是这条链的出口。',
    en: 'Signatures answer who sent it. Certificates answer why this key should be believed. TLS assembles both with symmetric encryption into one conversation. The padlock you click every day is the exit of that chain.',
  },
  demoAfterSection: 2,
  sections: [
    {
      heading: {
        zh: '签名证明两件事',
        en: 'What a signature actually proves',
      },
      body: {
        zh: [
          '数字签名（digital signature）证明两件事：这条消息来自私钥持有者，并且内容没有被改动。它不是加密——签名之后的内容依然公开，谁都能读。',
          '实际做法是先对消息做哈希（hash），得到一个短摘要，再对摘要签名。这样无论消息多长，签名都是固定长度，验证时重算摘要即可。',
        ],
        en: [
          'A digital signature proves two things: the message came from the private key owner, and the content has not changed. It is not encryption. Signed text stays readable by anyone, which is the point: you want people to read your announcement and still be sure it is yours.',
          'In practice you hash the message into a short digest and sign the digest. That keeps the signature a fixed size however long the message is, and verification simply recomputes the hash and compares. Hashing also makes signing very large files practical.',
        ],
      },
    },
    {
      demoStep: {
        step: 2,
        label: { zh: '看第 3 步的证书与签名', en: 'See the certificate step in the handshake' },
      },
      heading: {
        zh: '证书：把名字和公钥绑起来',
        en: 'Certificates tie a name to a key',
      },
      body: {
        zh: [
          '光有一个公钥，你不知道它是谁的。证书（certificate）就是一份声明：由证书颁发机构（CA）用自己的私钥签名，写明这把公钥属于这个域名。',
          '浏览器和操作系统预装了一批根证书（root certificate）。信任沿着签名链一路上溯到某个根，链条完整，域名才显示正常的锁标。CA 的私钥一旦泄露，整条链都会动摇。',
        ],
        en: [
          'A public key on its own does not tell you whose it is. A certificate is a signed statement from a certificate authority (CA): this key belongs to this domain, and the CA vouches for it with its own private key.',
          'Browsers and operating systems ship with root certificates built in. Trust walks up the chain of signatures until it reaches a root; only a complete chain earns a normal padlock. If a CA key leaks, the whole chain wobbles everywhere at once.',
        ],
      },
    },
    {
      demoStep: {
        step: 0,
        label: { zh: '从 ClientHello 开始走', en: 'Start at ClientHello' },
      },
      heading: {
        zh: 'TLS 1.3 的一次握手',
        en: 'One TLS 1.3 handshake',
      },
      body: {
        zh: [
          '打开一个 HTTPS 页面时，TLS 1.3 先做密钥交换：客户端和服务器用 ECDHE（临时椭圆曲线 Diffie–Hellman）各自算出会话密钥。这里的 E 是 ephemeral，临时——每次连接都换一对。',
          '接着服务器出示证书，客户端验证签名，确认对面确实是这个域名。握手结束后，双方换成对称加密传输数据，因为对称算法快得多，AES-GCM 与 ChaCha20-Poly1305 是常见选择。',
        ],
        en: [
          'When you open an HTTPS page, TLS 1.3 first does key exchange: client and server each derive a session key with ECDHE, elliptic-curve Diffie–Hellman with ephemeral keys. The E stands for ephemeral, fresh for every connection, so no key is ever reused across sessions. Older designs tied every session to one long-term key; this one does not.',
          'The server then presents its certificate, and the client checks the signature to confirm the domain. Once the handshake ends, traffic switches to symmetric encryption such as AES-GCM or ChaCha20-Poly1305, which is far faster than public-key maths. The expensive part happens once, at the start.',
        ],
      },
      callout: {
        tone: 'note',
        title: { zh: '一个往返就够', en: 'One round trip' },
        text: {
          zh: 'TLS 1.3 的完整握手只需一个往返（1-RTT），证书也在加密通道里传输；但 ClientHello 中的 SNI 默认仍是明文，旁观者通常仍能看出你访问的域名，除非启用 ECH（Encrypted Client Hello）。',
          en: 'A full TLS 1.3 handshake takes a single round trip, and the certificate travels encrypted; but the SNI in ClientHello is still plaintext, so an observer usually still sees the domain unless ECH (Encrypted Client Hello) is in use.',
        },
      },
    },
    {
      heading: {
        zh: '前向保密',
        en: 'Forward secrecy',
      },
      body: {
        zh: [
          'ECDHE 的临时密钥用完就丢。即使服务器的长期私钥某天泄露，攻击者也无法解开昨天录下的流量，因为那次的会话密钥已经不存在了。这个性质叫前向保密（forward secrecy）。',
          '旧的静态 RSA 密钥交换没有这个性质：一旦私钥泄露，过去所有流量都能被解开。TLS 1.3 干脆删掉了这类模式，只保留能提供前向保密的密钥交换。',
        ],
        en: [
          'ECDHE keys are discarded when the connection ends. Even if the long-term private key of the server leaks tomorrow, traffic captured today stays closed tomorrow, because that session key no longer exists. This is forward secrecy, and it changes what a single breach can cost.',
          'The old static RSA key exchange lacked the property: one leaked key unlocked every past session. TLS 1.3 removed those modes and kept only exchanges that provide forward secrecy, which is why modern captures age well. The trade-off is a fresh key exchange per connection, cheap on modern hardware.',
        ],
      },
    },
    {
      heading: {
        zh: 'HTTPS 到底保证了什么',
        en: 'What HTTPS actually promises',
      },
      body: {
        zh: [
          'HTTPS 等于加密加身份：中间人看不到内容，也无法冒充域名。这两点由前面的密钥交换和证书共同提供，缺一不可；只加密不验身份，等于蒙着眼握手。',
          '但它不保证网站善良。钓鱼站同样可以申请证书、显示锁标。锁标的意思是「你确实在和这个域名对话」，不是「这个域名值得信任」。',
        ],
        en: [
          'HTTPS is encryption plus identity: a middlebox cannot read the traffic or impersonate the domain. Both halves come from the key exchange and the certificate together, and neither is much use on its own. Encryption without identity invites the middleman; identity without encryption leaks everything.',
          'It does not promise the site is honest. Phishing sites buy certificates and show the padlock too. The padlock says you are talking to this domain, not that this domain deserves your trust, your password, or your card number. That judgement is still yours to make.',
        ],
      },
    },
  ],
  takeaway: {
    zh: '签名解决「是谁发的」，证书解决「凭什么是你」，TLS 把两者与对称加密拼成一次安全的对话。',
    en: 'Signatures answer who sent it, certificates answer why that key is yours, and TLS combines both with symmetric encryption into one safe conversation.',
  },
  misconception: {
    zh: '「有 HTTPS 就安全」只说对了一半。它保证传输加密与域名身份，不保证内容合法、软件没有漏洞，也不保证运营方诚实。',
    en: 'Having HTTPS is only half of safe. It guarantees encrypted transport and a domain identity, not lawful content, bug-free software, or an honest operator.',
  },
  demoHint: {
    zh: '跟着握手步骤走一遍，注意哪几步用非对称运算，哪一步之后换成了对称加密。',
    en: 'Step through the handshake and notice which steps use public-key operations, and where symmetric encryption takes over.',
  },
};

export default ch05;
