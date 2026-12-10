import type { ChapterCopy } from './types';

const ch05: ChapterCopy = {
  id: 'ch05',
  number: '05',
  kicker: { zh: '签名与 TLS · Signatures and TLS', en: 'Signatures and TLS' },
  title: {
    zh: '证明是你，也证明没被改',
    en: 'Proof of who sent it, proof it arrived intact',
  },
  lede: {
    zh: '签名、证书、TLS 各管一件事：这条消息是谁发的，这把公钥属于谁，一次连接怎样同时做到加密和验证身份。三件凑齐，才有你每天看到的锁标。',
    en: 'Signatures, certificates and TLS answer three different questions: who sent this message, whose key is this, and how a connection gets both encryption and identity at once. Together they produce the padlock you see every day.',
  },
  demoAfterSection: 2,
  sections: [
    {
      heading: {
        zh: '签名证明两件事',
        en: 'Two things a signature proves',
      },
      body: {
        zh: [
          '数字签名（digital signature）证明两件事：消息来自私钥持有者，内容没被改过。它不是加密；签名后的内容照样公开，谁都能读，这正是它有用的地方。',
          '实际做法是先对消息做哈希（hash），得到一段短摘要，再对摘要签名。消息再长，签名都是固定大小，验证时重算一次摘要就行。大文件也签得动。',
        ],
        en: [
          'A digital signature proves two things: the message came from the private key owner, and the content is unchanged. It is not encryption. Signed text stays readable, which is the point: you publish a notice and still prove it is yours.',
          'In practice you hash the message into a short digest and sign the digest. The signature stays a fixed size however long the message is, and verification just recomputes the hash. Hashing also makes signing large files practical.',
        ],
      },
    },
    {
      demoStep: {
        step: 2,
        label: { zh: '看演示第 3 步：服务器出示证书', en: 'Step 3: the server presents its certificate' },
      },
      heading: {
        zh: '证书把名字和公钥绑在一起',
        en: 'A certificate ties a name to a key',
      },
      body: {
        zh: [
          '光有公钥，你不知道它是谁的。证书（certificate）就是一份声明，由证书颁发机构（CA）用自己的私钥签名，写明这把公钥属于这个域名。',
          '浏览器和操作系统预装了一批根证书（root certificate）。信任沿着签名链往上走，走到某个根为止。链条完整，域名才显示正常锁标。',
        ],
        en: [
          'A public key alone does not say whose it is. A certificate is a statement signed by a certificate authority (CA) with its own private key: this key belongs to this domain. The CA is the party both sides already trust.',
          'Browsers and operating systems ship with root certificates. Trust walks up the chain of signatures until it reaches a root; only a complete chain earns a normal padlock. A leaked CA key shakes every chain built on it at once.',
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
          '打开 HTTPS 页面时，TLS 1.3 先做密钥交换。客户端和服务器用 ECDHE 各自算出会话密钥；E 是 ephemeral，临时，每次连接换一对。',
          '服务器随后出示证书，客户端验证签名，确认对面确实是这个域名。握手结束后换成对称加密，AES-GCM 或 ChaCha20-Poly1305，因为对称算法快得多。',
        ],
        en: [
          'When you open an HTTPS page, TLS 1.3 starts with key exchange. Client and server derive a session key with ECDHE; the E stands for ephemeral, so every connection gets a fresh pair. Nothing is reused from yesterday.',
          'The server then presents its certificate, and the client checks the signature to confirm the domain. After the handshake, traffic switches to symmetric encryption such as AES-GCM or ChaCha20-Poly1305, which is much faster. The expensive part happens once.',
        ],
      },
      callout: {
        tone: 'note',
        title: { zh: '一个往返', en: 'One round trip' },
        text: {
          zh: 'TLS 1.3 的握手只要一个往返，证书也在加密通道里走。但 ClientHello 里的 SNI 默认是明文，旁观者通常仍看得出你访问哪个域名，除非启用 ECH。',
          en: 'A TLS 1.3 handshake takes one round trip, and the certificate travels encrypted. But the SNI in ClientHello is plaintext by default, so an observer usually still sees which domain you visit unless ECH is in use.',
        },
      },
    },
    {
      demoStep: {
        step: 5,
        label: { zh: '看第 6 步：私钥泄露之后', en: 'Step 6: after the private key leaks' },
      },
      heading: {
        zh: '前向保密',
        en: 'Forward secrecy',
      },
      body: {
        zh: [
          'ECDHE 的临时密钥用完就丢。就算服务器的长期私钥某天泄露，昨天录下的流量也解不开，因为那一次的会话密钥已经不存在了。这个性质叫前向保密（forward secrecy）。',
          '旧的静态 RSA 密钥交换没有这个性质：私钥一泄露，过去所有流量都能解开。TLS 1.3 直接删掉了这类模式，只留能提供前向保密的交换。',
        ],
        en: [
          'ECDHE keys are thrown away when the connection closes. Even if the server’s long-term key leaks tomorrow, traffic recorded yesterday stays shut, because that session key no longer exists. The property is called forward secrecy.',
          'The old static RSA exchange lacked it: one leaked key opened every past session. TLS 1.3 removed those modes and kept only exchanges that provide forward secrecy. A fresh key exchange per connection costs a little compute and buys exactly that.',
        ],
      },
    },
    {
      heading: {
        zh: 'HTTPS 保证什么，不保证什么',
        en: 'What HTTPS does and does not promise',
      },
      body: {
        zh: [
          'HTTPS 是加密加身份：中间人看不到内容，也没法冒充域名。这两件事由密钥交换和证书一起提供，少一件都不行。只加密不验身份，等于蒙着眼握手。',
          '但它不保证网站善良。钓鱼站也能申请证书、照样显示锁标。锁标只说明你在和这个域名对话，不说明这个域名值得你把密码和卡号交出去。',
        ],
        en: [
          'HTTPS is encryption plus identity: a middlebox cannot read the traffic or impersonate the domain. Key exchange and certificates supply the two halves, and neither works alone. Encryption without identity is a handshake with your eyes closed.',
          'It does not promise the site is honest. Phishing sites buy certificates and show the padlock too. The padlock says you are talking to this domain, not that this domain deserves your trust. That call is still yours.',
        ],
      },
    },
  ],
  takeaway: {
    zh: '证书把公钥和域名绑在一起，签名证明消息没被改，TLS 用这两样东西确认对面之后再开始加密。',
    en: 'A certificate ties a key to a domain, a signature proves the message is intact, and TLS uses both to check who is there before it starts encrypting.',
  },
  misconception: {
    zh: '「有 HTTPS 就安全」只说对一半。它保证传输加密和域名身份，不保证内容合法、软件没漏洞、运营方诚实。',
    en: 'HTTPS is only half of safe. It guarantees encrypted transport and a domain identity, not lawful content, bug-free software or an honest operator.',
  },
  demoHint: {
    zh: '跟着握手走一遍，注意哪几步用非对称运算、哪一步之后换成对称加密；最后一步看私钥泄露之后还能不能解开旧流量。',
    en: 'Step through the handshake to see where public-key operations stop and symmetric encryption starts; the last step asks what a leaked key can still open.',
  },
};

export default ch05;
