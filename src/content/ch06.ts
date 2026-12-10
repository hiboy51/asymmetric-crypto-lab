import type { ChapterCopy } from './types';

const ch06: ChapterCopy = {
  id: 'ch06',
  number: '06',
  kicker: { zh: '安全边界 · Boundaries', en: 'Boundaries' },
  title: {
    zh: '保证到哪里为止',
    en: 'Where the guarantees stop',
  },
  lede: {
    zh: '密码学的保证有明确边界，边界由攻击成本划定。量子计算正在挪这条线。迁移之所以急，是因为一个不起眼的词：先存后解。',
    en: 'Cryptographic guarantees have hard edges, and cost draws them. Quantum computing is moving those edges, and the rush to migrate comes from an unglamorous phrase: harvest now, decrypt later.',
  },
  demoAfterSection: 3,
  sections: [
    {
      demoStep: {
        step: 0,
        label: { zh: '看演示里的强度对照表', en: 'See the strength table in the demo' },
      },
      heading: {
        zh: '112 bit 是什么意思',
        en: 'What 112 bits means',
      },
      body: {
        zh: [
          '安全强度（security strength）不是密钥长度。NIST 的表里，RSA-2048 大约相当于 112 bit，P-256 椭圆曲线大约相当于 128 bit。',
          '意思是：目前最好的通用攻击大约要 2¹¹² 或 2¹²⁸ 次操作。位数只在同一类算法里能比，跨算法直接比位数，得出的结论一定是错的。',
        ],
        en: [
          'Security strength is not key length. In the NIST tables, RSA-2048 is about 112 bits and P-256 about 128. Those numbers measure the work of the best known attack, not the size of the key.',
          'Concretely: the best generic attack needs about 2^112 or 2^128 operations. Bit lengths only compare within one family, because the attacks are different problems. A 2048-bit RSA key is bigger than a 256-bit elliptic key and still weaker.',
        ],
      },
      callout: {
        tone: 'note',
        title: { zh: '位数不是强度', en: 'Length is not strength' },
        text: {
          zh: 'RSA 的 2048 位是那个数的长度，强度只有 112 bit。中间差的那一截，被已知的攻击方法吃掉了。',
          en: 'RSA’s 2048 bits is the length of the number; its strength is 112 bits. Known attacks eat the difference.',
        },
      },
    },
    {
      demoStep: {
        step: 3,
        label: { zh: '看演示里 Grover 那一步', en: 'The Grover step in the demo' },
      },
      heading: {
        zh: '量子计算的两把刀',
        en: 'Two quantum attacks',
      },
      body: {
        zh: [
          'Shor 算法（1994）能在多项式时间内分解大整数、求离散对数。一旦有足够大、能容错的量子计算机，RSA、ECC、DH 会一起失效。',
          'Grover 算法只开平方：2¹²⁸ 次搜索降到 2⁶⁴ 次。对称加密的强度因此减半，所以把 AES-128 换成 AES-256 就够了，不用换算法。',
        ],
        en: [
          'Shor’s algorithm (1994) factors integers and solves discrete logarithms in polynomial time. A large, fault-tolerant quantum computer would not weaken RSA, ECC and DH; it would break all three. That is why the response is a new family of algorithms.',
          'Grover’s algorithm only takes a square root: a 2^128 search becomes 2^64. Symmetric strength halves, so moving from AES-128 to AES-256 is enough; no new cipher is needed. Doubling the key undoes the halving. The cipher stays; only the key gets longer.',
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
          '2024 年 8 月，NIST 定稿了三份后量子密码（post-quantum cryptography）标准：FIPS 203 的 ML-KEM 管密钥封装，FIPS 204 的 ML-DSA 和 FIPS 205 的 SLH-DSA 管签名。',
          '它们不靠分解或离散对数，主要靠格（lattice）上的难题；SLH-DSA 只靠哈希。名字换了，分工没变：一个协商密钥，两个签名。',
        ],
        en: [
          'In August 2024 NIST finalised three post-quantum standards: FIPS 203 defines ML-KEM for key encapsulation, while FIPS 204 (ML-DSA) and FIPS 205 (SLH-DSA) define signatures. They are final standards, ready to deploy, not drafts. Vendors already ship them.',
          'They rest on different problems, mostly lattices, with SLH-DSA relying only on hashes. New names, same jobs: one agrees on keys, two sign, with different trade-offs in key size and speed. SLH-DSA is the conservative backup.',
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
          '迁移已经在发生。浏览器和 CDN 之间开始用混合密钥交换（hybrid key exchange）：X25519 和 ML-KEM-768 同时跑，两把密钥混成一把。',
          '只要其中一个没被攻破，连接就还安全。紧迫感来自「先存后解」：今天录下的流量，可以等量子计算机成熟了再解。所以迁移不是等威胁出现才做。',
        ],
        en: [
          'Deployment has started. Browsers and CDNs now run hybrid key exchange: X25519 and ML-KEM-768 together, their outputs mixed into one session key. An attacker has to break both, and neither is broken today. Either half alone would be weaker.',
          'The connection stays safe as long as either half holds. The urgency comes from harvest now, decrypt later: traffic captured today may be readable once quantum machines mature. So migration starts before the threat arrives.',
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
          '最后一条最实用：不要自己设计加密方案，也不要自己挑参数。用 TLS、libsodium 或经过审计的库，把填充、随机数、时序这些坑交给维护多年的人。',
          '本站的数字都是教具，演示的是原理，不是能拿去保护真实数据的实现。真正的系统里，一个错误的随机数就能让上面所有数学白费。这类事故出过很多次。',
        ],
        en: [
          'The most practical rule: do not invent schemes and do not pick your own parameters. Use TLS, libsodium or an audited library, and leave padding, randomness and timing to people who have maintained them for years.',
          'Every number on this site is a teaching aid. We show principles, not an implementation for protecting real data. In production, one weak random number undoes all the maths above. Such failures happen in real products.',
        ],
      },
    },
  ],
  takeaway: {
    zh: '先把 TLS 升到 1.3、打开混合密钥交换。能现在做的事，等到威胁出现再做就贵了。',
    en: 'Upgrade to TLS 1.3 and turn on hybrid key exchange now. Migration is cheaper before the threat than after it.',
  },
  misconception: {
    zh: '「量子计算机明天就能破解一切」太乐观：它需要百万级量子比特，还要能容错。但先存后解的威胁已经在那儿了。',
    en: 'The idea that quantum computers break everything tomorrow is too optimistic: it takes millions of physical qubits with fault tolerance. But harvest now, decrypt later is already here.',
  },
  demoHint: {
    zh: '对比 112 bit 和 128 bit 的差距，再看 Grover 把对称密钥砍半之后，AES-256 还剩多少。',
    en: 'Compare 112-bit and 128-bit strength, then check what AES-256 still has left after Grover halves it.',
  },
};

export default ch06;
