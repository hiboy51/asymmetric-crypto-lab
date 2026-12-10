import type { ChapterCopy } from './types';

const ch03: ChapterCopy = {
  id: 'ch03',
  number: '03',
  kicker: { zh: '第 03 章 · 密钥交换', en: 'Chapter 03 · Key exchange' },
  title: {
    zh: '两种颜色，一桶没人能分开的颜料',
    en: 'Two colours and a bucket nobody can unmix',
  },
  lede: {
    zh: 'Diffie–Hellman 解决的是第 1 章留下的死结：两个从没见过面的人，在所有人都听得见的信道上，算出一个只有他们知道的秘密。',
    en: 'Diffie–Hellman solves the deadlock from chapter 1: two people who have never met, on a channel everyone can hear, end up with a secret only they know.',
  },
  demoAfterSection: 2,
  sections: [
    {
      heading: {
        zh: '混色容易，分色难',
        en: 'Mixing is easy, unmixing is not',
      },
      body: {
        zh: [
          'Diffie–Hellman 密钥交换（key exchange）常用颜料打比方。黄色是公开的，谁都能取一桶。Alice 偷偷加一点蓝，Bob 偷偷加一点红，然后两人当众交换手里的混合色。',
          'Alice 收到橙（黄加红），再加上自己的蓝；Bob 收到绿（黄加蓝），再加上自己的红。两人都得到黄加蓝加红，颜色一模一样。旁观者只有橙和绿，分不出里面各有什么。',
        ],
        en: [
          'Diffie–Hellman key exchange is best explained with paint. Yellow is public; anyone can take a bucket. Alice secretly adds blue, Bob secretly adds red, and then they swap their mixtures in the open, in full view of everyone. The eavesdropper sees two colours and nothing else.',
          'Alice receives orange (yellow plus red) and stirs in her blue. Bob receives green (yellow plus blue) and stirs in his red. Both now hold yellow plus blue plus red, identical. An observer holds only orange and green, and cannot pull them apart.',
        ],
      },
      callout: {
        tone: 'note',
        title: { zh: '类比的边界', en: 'Where the analogy stops' },
        text: {
          zh: '颜料只是类比。真正的安全性来自离散对数：混色在物理上几乎不可逆，而数学里的「不可逆」需要靠参数规模来保证。',
          en: 'Paint is only an analogy. The real guarantee comes from discrete logarithms: mixing is physically near-irreversible, while mathematical irreversibility has to be bought with parameter size.',
        },
      },
    },
    {
      demoStep: {
        step: 2,
        label: { zh: '看 A = g^a 怎么算出来', en: 'Watch A = g^a being computed' },
      },
      heading: {
        zh: '换成数字，同一套动作',
        en: 'The same trick, in numbers',
      },
      body: {
        zh: [
          '数字版用一个质数 p 和一个底数 g，两者都公开。取教学尺寸 p=23、g=5。Alice 选秘密的 a=6，算出 5 的 6 次方除以 23 余 8，把 8 发出去。',
          'Bob 选 b=15，算出 5 的 15 次方除以 23 余 19，发回来。Alice 用 19 的 6 次方得到 2；Bob 用 8 的 15 次方也得到 2。共享密钥 s=2，谁也没有把它发出去过。',
        ],
        en: [
          'In numbers we use a prime p and a base g, both public. At teaching size, p = 23 and g = 5. Alice picks a secret a = 6 and computes 5^6 mod 23 = 8, then sends 8 across the open channel.',
          'Bob picks b = 15 and computes 5^15 mod 23 = 19, and sends it back. Alice raises 19 to the 6th power and gets 2; Bob raises 8 to the 15th and also gets 2. The shared secret is 2, and it was never transmitted.',
        ],
      },
    },
    {
      demoStep: {
        step: 8,
        label: { zh: '看 Eve 手里到底有几个数', en: 'See exactly what Eve holds' },
      },
      heading: {
        zh: 'Eve 手里只有四个数',
        en: 'Eve holds four numbers',
      },
      body: {
        zh: [
          '窃听者能拿到 p=23、g=5、A=8、B=19。想算出 s，她得从 8 反推出 a=6，也就是解一次离散对数。在 23 这个表盘上，她一秒就做到了。',
          '真实参数下 p 约 2048 比特（617 位十进制数字），逐个试的代价大得没有意义。注意她并没有「破解算法」，只是没有足够的时间把候选逐一试完，而这正是设计者唯一指望的东西。',
        ],
        en: [
          'An eavesdropper sees p = 23, g = 5, A = 8 and B = 19. To find the secret she must recover a = 6 from 8, which means solving a discrete logarithm. On a dial of 23 she does it in a second by trying every exponent.',
          'With real parameters p is about 2048 bits — 617 decimal digits — and that step is far out of reach. Note that she never breaks the algorithm; she simply runs out of time, and time is the only resource the scheme spends. That cost is the whole security argument, and it is set by the size of the numbers.',
        ],
      },
      callout: {
        tone: 'warn',
        title: { zh: '演示里 Eve 一定会赢', en: 'In the demo, Eve always wins' },
        text: {
          zh: '这不是协议失败，而是我们把表盘缩小到了玩具尺寸。换到真实参数，同一套算法就变得难以撼动。',
          en: 'That is not a failure of the protocol; the dial has been shrunk to toy size. At real parameters the same algorithm becomes immovable.',
        },
      },
    },
    {
      demoJump: {
        zh: '回到演示，打开「中间人攻击」开关',
        en: 'Back to the demo: switch on the man-in-the-middle toggle',
      },
      heading: {
        zh: '中间人可以各骗一半',
        en: 'A stranger in the middle',
      },
      body: {
        zh: [
          'DH 只保证双方算出同一个密钥，不保证对面是谁。Mallory 可以分别和 Alice、Bob 各做一次 DH，得到两把不同的密钥，然后坐在中间转发。',
          'Alice 以为自己握着和 Bob 的密钥，Bob 也这么以为。Mallory 解密、读一遍、再加密发出去，两边都看不出异常。这就是中间人攻击（man-in-the-middle attack）。',
        ],
        en: [
          'Diffie–Hellman guarantees that two parties end up with the same key. It says nothing about who the other party is. Mallory can run the protocol twice — once with Alice, once with Bob — holding two different keys and sitting in between.',
          'Alice believes she shares a key with Bob; Bob believes the same. Mallory decrypts, reads, re-encrypts, and neither side notices. This is a man-in-the-middle attack, and it works precisely because the maths was never asked to prove an identity. A key is not a name.',
        ],
      },
    },
    {
      heading: {
        zh: '所以还需要认证',
        en: 'Which is why we need authentication',
      },
      body: {
        zh: [
          '补丁不在 DH 本身，而在身份认证（authentication）：Alice 必须能确认那个「B=19」真的来自 Bob，而不是来自坐在中间的某个人。',
          '办法是让 Bob 用私钥签名，或者出示一张由证书颁发机构（certificate authority）签发的证书。密钥交换解决「怎么有共同秘密」，认证解决「和谁共享」，两件事缺一不可。',
        ],
        en: [
          'The fix is not in the maths of Diffie–Hellman but in authentication: Alice must be able to confirm that B = 19 really came from Bob, and not from someone sitting in the middle. Without that check, a shared secret is shared with a stranger.',
          'Signing the exchange, or presenting a certificate issued by a CA, does that. Key exchange answers how do we get a shared secret; authentication answers with whom. Both are needed before a connection can be called secure. Chapter 5 shows how that check is actually made.',
        ],
      },
    },
  ],
  takeaway: {
    zh: 'Diffie–Hellman 让两个陌生人在公开信道上算出同一个秘密，但它不会告诉你对面是谁。',
    en: 'Diffie–Hellman lets two strangers derive the same secret in public, but it never tells you who is on the other end.',
  },
  misconception: {
    zh: 'DH 并没有「传输」密钥。双方各自算出了同一个 s，s 从未出现在网络上；被传输的只有 A 和 B 这两个中间值。',
    en: 'Diffie–Hellman does not transmit a key. Both sides compute the same s, which never appears on the network; only the intermediate values A and B travel.',
  },
  demoHint: {
    zh: '改一改 a 和 b，逐步走完交换：两条路径应该永远落在同一个 s 上。',
    en: 'Change a and b and step through the exchange: both paths should always land on the same s.',
  },
};

export default ch03;
