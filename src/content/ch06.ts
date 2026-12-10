import type { ChapterCopy } from './types';

const ch06: ChapterCopy = {
  id: 'ch06',
  number: '06',
  kicker: { zh: '第 06 章 · 边界', en: 'Chapter 06 · Boundaries' },
  title: {
    zh: '保证到哪里为止',
    en: 'Where the guarantees end',
  },
  lede: {
    zh: '密码学给的是有明确边界的保证：边界由攻击成本定义。量子计算正在移动这条边界，而迁移的紧迫感来自一个不太起眼的词——先存后解。',
    en: 'Cryptography gives guarantees with hard edges, and those edges are set by cost. Quantum computing is moving them, and the urgency comes from an unglamorous phrase: harvest now, decrypt later.',
  },
  demoAfterSection: 3,
  sections: [
    {
      demoStep: {
        step: 0,
        label: { zh: '看安全强度对照表', en: 'See the security-strength table' },
      },
      heading: {
        zh: '112 bit 是什么意思',
        en: 'What 112 bits means',
      },
      body: {
        zh: [
          '安全强度（security strength）不等于密钥长度。NIST 的对照表里，RSA-2048 大约相当于 112 bit，P-256 椭圆曲线大约相当于 128 bit。',
          '意思是：目前最好的通用攻击大约需要 2^112 或 2^128 次基本操作。位数只能在同一类算法内部比较，跨算法直接比位数会得出错误结论。',
        ],
        en: [
          'Security strength is not key length. In the NIST tables, RSA-2048 is about 112 bits and P-256 is about 128. Those numbers describe the effort of the best known generic attack, not the size of anything you can hold. That is the number an attacker has to beat.',
          'Bit lengths only compare within one algorithm family, because the attacks are different problems. Compare strength, not the size of the key; a 2048-bit RSA key is far larger than a 256-bit elliptic key and still weaker. Size and strength are different axes.',
        ],
      },
      callout: {
        tone: 'note',
        title: { zh: '2048 位不等于 2048 bit 安全', en: '2048 bits is not 2048 bits of safety' },
        text: {
          zh: 'RSA 的 2048 位是数字的长度，安全强度只有 112 bit。中间那一大截，被已知的攻击方法吃掉了。',
          en: 'RSA 2048-bit is the length of the number; its strength is 112 bits. Known attacks eat the difference.',
        },
      },
    },
    {
      demoStep: {
        step: 3,
        label: { zh: '看 Grover 把强度砍半', en: 'See Grover halve the strength' },
      },
      heading: {
        zh: '量子计算的两把刀',
        en: 'Two quantum threats',
      },
      body: {
        zh: [
          'Shor 算法（1994）能在多项式时间内分解大整数、求离散对数。一旦有足够大、足够容错的量子计算机，RSA、ECC、DH 会同时失效——不是变弱，是失效。',
          'Grover 算法只开平方：把 2^128 次搜索降到 2^64。对称加密的强度因此减半，所以把 AES-128 换成 AES-256 就够了，不用换算法。',
        ],
        en: [
          'The Shor algorithm (1994) factors integers and solves discrete logarithms in polynomial time. A large, fault-tolerant quantum computer would not weaken RSA, ECC and DH; it would break them, and it would break all three at once. That is why the response is a new family of algorithms.',
          'The Grover algorithm only takes a square root: a 2^128 search becomes 2^64. Symmetric strength halves, which is why AES-256 is the answer and no new cipher is needed. Doubling the key undoes the halving, which is the entire migration for symmetric cryptography.',
        ],
      },
    },
    {
      heading: {
        zh: '后量子标准已经落地',
        en: 'Post-quantum standards are here',
      },
      body: {
        zh: [
          '2024 年 8 月，NIST 定稿了三份后量子密码（post-quantum cryptography）标准：FIPS 203 的 ML-KEM 负责密钥封装，FIPS 204 的 ML-DSA 和 FIPS 205 的 SLH-DSA 负责签名。',
          '它们不再依赖分解或离散对数，主要建立在格（lattice）上的难题，以及哈希函数的安全性上。名字换了，角色没变：一个用来协商密钥，两个用来签名。',
        ],
        en: [
          'In August 2024, NIST finalised three post-quantum standards: FIPS 203 defines ML-KEM for key encapsulation, while FIPS 204 (ML-DSA) and FIPS 205 (SLH-DSA) define signatures. They are final standards, not drafts, and deployable now.',
          'They rest on different problems, mostly lattices plus hashes for SLH-DSA, rather than factoring or discrete logs. New names, same jobs: one to agree on keys, two to sign, with different trade-offs in key size and speed. SLH-DSA is the conservative backup.',
        ],
      },
    },
    {
      heading: {
        zh: '混合迁移',
        en: 'Migrating in hybrid mode',
      },
      body: {
        zh: [
          '迁移已经在发生。浏览器与 CDN 之间开始使用混合密钥交换（hybrid key exchange）：X25519 和 ML-KEM-768 同时跑，两把密钥混成一个会话密钥。',
          '这样只要其中一个没被攻破，连接就仍然安全。紧迫感来自「先存后解」：今天录下的流量，可能等量子计算机成熟之后再来解开。迁移不是等威胁出现才做，而是趁现在做。',
        ],
        en: [
          'Deployment has started. Browsers and CDNs now run hybrid key exchange: X25519 and ML-KEM-768 together, their outputs mixed into one session key. An attacker must break both, and neither is broken today. If one falls, the other still holds the session.',
          'The connection stays safe as long as either half holds. The urgency comes from harvest now, decrypt later: traffic captured today may be readable once quantum machines mature, so data sent now has a long shelf life. Anything you would mind reading in 2035 is already at risk.',
        ],
      },
    },
    {
      heading: {
        zh: '不要自造加密',
        en: 'Do not roll your own',
      },
      body: {
        zh: [
          '最后一条最实用：不要自己发明加密方案，也不要用自己挑的参数。用 TLS、libsodium、经过审计的标准库，把填充、随机数、时序这些坑交给维护了十几年的人。',
          '本站的所有数字都是教具。我们演示的是原理，不是可以拿去保护真实数据的实现。真正的系统里，一个错误的随机数就能让上面所有数学白费。',
        ],
        en: [
          'The most practical rule: do not invent schemes and do not hand-pick parameters. Use TLS, libsodium, audited standard libraries, and let people who have maintained padding and randomness for years handle those traps. Novel designs are where subtle flaws live.',
          'Every number on this site is a teaching aid. We show principles, not an implementation for protecting real data. In production, one weak random number, one reused nonce, one timing leak undoes all the maths above. Implementation is where the promises actually land.',
        ],
      },
    },
  ],
  takeaway: {
    zh: '现在就能做的三件事：升级 TLS、启用混合密钥交换、不要自造加密。',
    en: 'Three things you can do now: upgrade TLS, enable hybrid key exchange, and never roll your own crypto.',
  },
  misconception: {
    zh: '「量子计算机明天就能破解一切」过于乐观：它需要百万级量子比特并保持容错。但「先存后解」的威胁已经真实存在，所以迁移现在就得开始。',
    en: 'The idea that quantum computers break everything tomorrow is too optimistic: it takes millions of physical qubits with fault tolerance. But harvest now, decrypt later is already real, so migration starts now.',
  },
  demoHint: {
    zh: '对比 112 bit 与 128 bit 的差距，再看 Grover 把对称密钥砍半之后还剩多少。',
    en: 'Compare 112-bit and 128-bit strength, then see how much is left after Grover halves a symmetric key.',
  },
};

export default ch06;
