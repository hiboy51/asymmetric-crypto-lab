import type { ChapterCopy } from './types';

const ch03: ChapterCopy = {
  id: 'ch03',
  number: '03',
  kicker: { zh: '密钥交换 · Key exchange', en: 'Key exchange' },
  title: {
    zh: '不用见面，也有同一个秘密',
    en: 'A secret without ever meeting',
  },
  lede: {
    zh: 'Diffie–Hellman 解决上一章的死结：两个人在公开信道上说话，全程被人录音，最后各自算出一个只有他俩知道的数，而这个数从未被发送。',
    en: 'Diffie–Hellman solves the deadlock from chapter 1: two people talk in public, get recorded the whole time, and still walk away with a number only they know. That number is never sent.',
  },
  demoAfterSection: 2,
  sections: [
    {
      heading: {
        zh: '混色容易，分色难',
        en: 'Easy to mix, hard to unmix',
      },
      body: {
        zh: [
          '颜料是个好比方。黄色公开，谁都能取一桶。Alice 悄悄加一点蓝，Bob 悄悄加一点红，然后两人当众交换手里的混合色，动作谁都看得见。',
          'Alice 拿到橙，再加上自己的蓝；Bob 拿到绿，再加上自己的红。两个人都得到黄加蓝加红，颜色一样。旁观者只有橙和绿，拆不开里面各有什么。',
        ],
        en: [
          'Paint is a good analogy. Yellow is public; anyone can take some. Alice secretly adds blue, Bob secretly adds red, and then they swap the mixtures in the open where everyone can see. Watching tells you nothing useful.',
          'Alice gets orange and stirs in her blue; Bob gets green and stirs in his red. Both hold yellow plus blue plus red, the same colour. An observer holds orange and green, and cannot separate them.',
        ],
      },
      callout: {
        tone: 'note',
        title: { zh: '比方就到这里', en: 'Where the analogy ends' },
        text: {
          zh: '颜料混起来，物理上几乎回不去；数学里没有这种物理保证。离散对数之所以难，靠的是参数足够大。',
          en: 'Mixing paint is physically close to irreversible. Maths has no such physics; a discrete logarithm is only hard because the parameters are large.',
        },
      },
    },
    {
      demoStep: {
        step: 2,
        label: { zh: '看演示第 3 步：A 怎么算出来', en: 'Step 3: watch A being computed' },
      },
      heading: {
        zh: '换成数字也一样',
        en: 'The same thing in numbers',
      },
      body: {
        zh: [
          '数字版用两个公开参数：质数 p 和底数 g。取 p=23、g=5。Alice 选私密的 a=6，算出 5⁶ mod 23=8，把 8 发出去。',
          'Bob 选 b=15，算出 5¹⁵ mod 23=19，发回来。Alice 用 19⁶ mod 23 得到 2；Bob 用 8¹⁵ mod 23 也得到 2。共享密钥是 2，谁也没发过它。',
        ],
        en: [
          'The numeric version uses two public values, a prime p and a base g. Take p = 23 and g = 5. Alice picks a secret a = 6, computes 5^6 mod 23 = 8, and sends 8.',
          'Bob picks b = 15, computes 5^15 mod 23 = 19, and sends it back. Alice computes 19^6 mod 23 = 2; Bob computes 8^15 mod 23 = 2. The shared secret is 2, and neither of them sent it.',
        ],
      },
    },
    {
      demoStep: {
        step: 8,
        label: { zh: '看演示第 9 步：两边算出同一个 s', en: 'Step 9: both sides land on the same s' },
      },
      heading: {
        zh: 'Eve 手里只有四个数',
        en: 'Eve holds four numbers',
      },
      body: {
        zh: [
          '窃听者拿到 p=23、g=5、A=8、B=19。要算出 s，她得从 8 反推 a=6，也就是解一次离散对数。23 这个表盘上，她一秒就做到了。',
          '真实参数下 p 是 2048 位，这一步要试的次数远超任何机器的能力。她并没有破解算法，只是拿不到那么多时间，也凑不出那么多算力。',
        ],
        en: [
          'An eavesdropper sees p = 23, g = 5, A = 8 and B = 19. To get s she must turn 8 back into a = 6, which means a discrete logarithm. On a dial of 23 she does it in a second.',
          'At real size p has 2048 bits, and that step is far beyond any machine. She has not broken the algorithm; she has simply run out of time. Nothing else protects the secret. Only the cost of guessing stands in her way.',
        ],
      },
      callout: {
        tone: 'warn',
        title: { zh: '演示里 Eve 一定赢', en: 'In the demo, Eve always wins' },
        text: {
          zh: '这不是协议失败，是表盘被缩到了玩具尺寸。换成真实参数，同一步就跨不过去了。',
          en: 'That is not a broken protocol; the dial has been shrunk to toy size. At real parameters the same step is out of reach.',
        },
      },
    },
    {
      demoStep: {
        step: 9,
        label: { zh: '看第 10 步：Mallory 各建一条密钥', en: 'Step 10: Mallory keys with each side' },
      },
      heading: {
        zh: '中间人各骗一次',
        en: 'A middleman on both sides',
      },
      body: {
        zh: [
          'DH 只保证两人算出同一个密钥，不保证对面是谁。Mallory 分别和 Alice、Bob 各做一次 DH，手里就有了两把不同的密钥，然后坐在中间转发。',
          'Alice 以为自己握着和 Bob 的密钥，Bob 也这么想。Mallory 解密、读一遍、再加密发出去，两边都看不出异常。这就是中间人攻击（man-in-the-middle attack）。',
        ],
        en: [
          'Diffie–Hellman guarantees that two parties get the same key. It says nothing about who the other party is. Mallory can run it twice, once with Alice and once with Bob, and end up holding two different keys.',
          'Alice believes she shares a key with Bob, and Bob believes the same. Mallory decrypts, reads, re-encrypts, and neither side notices. This is a man-in-the-middle attack, and it works because the maths never checked an identity.',
        ],
      },
    },
    {
      heading: {
        zh: '认证补上身份',
        en: 'Authentication fills the gap',
      },
      body: {
        zh: [
          '补丁不在 DH 里，在身份认证（authentication）：Alice 得能确认 B=19 真的来自 Bob，而不是来自坐在中间的人。签个名，或者亮一张证书，都行。',
          '密钥交换管「怎么有共同秘密」，认证管「和谁共享」。两件事都做到，连接才算立住；缺一件，前面算得再漂亮也白搭。证书和签名就是干这个的。',
        ],
        en: [
          'The fix is not in Diffie–Hellman but in authentication: Alice needs to know that B = 19 came from Bob and not from someone in the middle. A signature or a certificate does that. Without it, a shared secret is shared with a stranger.',
          'Key exchange answers how to get a shared secret; authentication answers with whom. You need both. Miss one and the arithmetic in front of it buys you nothing. Chapter 5 shows how the check is made.',
        ],
      },
    },
  ],
  takeaway: {
    zh: 'Diffie–Hellman 让两个陌生人在公开信道上算出同一个秘密，但它不告诉你对面是谁。',
    en: 'Diffie–Hellman gives two strangers the same secret in public. It never tells them who is on the other end.',
  },
  misconception: {
    zh: 'DH 没有传输密钥。s 是双方各自算出来的，网络上只有 A 和 B。把它当成「交换密钥」，容易忽略这一点。',
    en: 'Diffie–Hellman does not transmit a key. Both sides compute s; only A and B ever travel. Calling it key exchange hides that detail.',
  },
  demoHint: {
    zh: '改一改 a 和 b，逐步走完交换：两条路径应该落在同一个 s 上。再走到最后两步，看 Mallory 怎样把它变成两个。',
    en: 'Change a and b and step through: both routes should land on the same s. Then take the last two steps and watch Mallory split it in two.',
  },
};

export default ch03;
