import type { ChapterCopy } from './types';

const ch01: ChapterCopy = {
  id: 'ch01',
  number: '01',
  kicker: { zh: '对称加密 · Symmetric encryption', en: 'Symmetric encryption' },
  title: {
    zh: '同一把钥匙，怎么交到对方手里',
    en: 'One key, and no safe way to hand it over',
  },
  lede: {
    zh: '对称加密又快又稳，是今天真正干活的那一个。它只有一个前提：两个人得先拥有同一把钥匙——而这件事在公开网络上出奇地难。',
    en: 'Symmetric encryption is fast, sturdy, and does most of the real work today. It has one precondition: both sides must already hold the same key. On a public network, that is the hard part.',
  },
  demoAfterSection: 2,
  sections: [
    {
      heading: {
        zh: '快，但只有一把钥匙',
        en: 'Fast, with a single key',
      },
      body: {
        zh: [
          '对称加密（symmetric encryption）只有一把钥匙：用它上锁，也用它开锁。AES 和 ChaCha20 都属于这一类，今天网页上的流量绝大部分由它们加密。',
          '它快得惊人：AES 的每一步都是简单的位运算，现代 CPU 甚至内置了专门指令（AES-NI），手机芯片每秒能处理上 GB 的数据。也正因为如此，真正保护你聊天记录和银行卡号的，一直是对称加密。',
        ],
        en: [
          'Symmetric encryption uses one key to lock and the same key to unlock. AES and ChaCha20 are the workhorses, and they encrypt the overwhelming majority of the traffic you see online, from bank pages to chat apps, usually without you noticing.',
          'They are astonishingly fast: AES rounds are simple bit operations, and modern CPUs even ship dedicated instructions (AES-NI), so a phone chip moves gigabytes per second and encryption barely registers in the experience. That is why your messages and card numbers are guarded by symmetric ciphers, not by the public-key maths in later chapters.',
        ],
      },
      aside: {
        label: { zh: '分工 · Division of labour', en: 'Division of labour' },
        text: {
          zh: '非对称算法（也就是公钥算法）负责开头——协商密钥、验证身份；对称算法负责干活——加密真正的数据。两套东西不是替代关系。',
          en: 'Public-key algorithms open the conversation: agreeing on a key, checking an identity. Symmetric algorithms carry it. One does not replace the other.',
        },
      },
    },
    {
      heading: {
        zh: '加密是一对互逆的动作',
        en: 'Encryption is a reversible transformation',
      },
      body: {
        zh: [
          '加密不是把内容藏起来，而是按一条明确的规则，把明文改写成密文；解密就是反过来执行同一条规则。规则里那个可以更换的参数，就是钥匙。',
          '它只要求两件事：不知道钥匙时还原不了，知道钥匙时能立刻还原。算法本身可以是公开的，安全性全部押在钥匙上。',
          '对称就是加密与解密共用同一把钥匙。它并不「低级」，只是必须先解决一个问题：怎么把钥匙交给对方。',
        ],
        en: [
          'Encryption does not hide content; it rewrites plaintext into ciphertext by an explicit rule, and decryption runs that rule backwards. The dial inside the rule is the key.',
          'Two requirements follow: without the key it must be impractical to reverse, and with the key it must be instant. The algorithm itself can be public, because the security rides entirely on the key.',
          'Symmetric means one key does both jobs. It is not a weaker idea; it simply has a delivery problem: how do you get the key to the other side?',
        ],
      },
      aside: {
        label: { zh: '原则 · 算法公开，钥匙保密', en: 'Kerckhoffs’s principle' },
        text: {
          zh: '一条密码的安全性不应该依赖「别人不知道算法是什么」。算法可以公开，钥匙必须保密。',
          en: 'Security should never depend on an attacker not knowing how the cipher works. The algorithm may be public; the key must stay secret.',
        },
      },
    },
    {
      heading: {
        zh: '从凯撒到 AES',
        en: 'From Caesar to AES',
      },
      body: {
        zh: [
          '凯撒位移（Caesar cipher）是两千年前的替换密码：每个字母往后挪 k 位，越过 Z 绕回 A。本章用它当教具，因为每一步都能手算、能当场验证，不需要相信黑盒。',
          '它的钥匙空间很小。字母表只有 26 个字母，位移 0 和 26 都等于没动，所以真正不同的钥匙是 1 到 25 这 25 把。25 次尝试，人眼能试完，计算机只要几微秒。',
        ],
        en: [
          'The Caesar cipher is a two-thousand-year-old substitution cipher: every letter moves k places forward, wrapping from Z back to A. It is the teaching aid here because each step can be done by hand and checked on the spot, with no black box to trust.',
          'Its key space is tiny. The alphabet has 26 letters, and shifts 0 and 26 leave the text unchanged, so only the 25 keys from 1 to 25 are distinct. Twenty-five guesses is a glance for a person and microseconds for a machine.',
        ],
      },
      demoStep: {
        step: 2,
        label: {
          zh: '把位移调到 +3，按一次「加密」',
          en: 'Set the shift to +3 and press “Encrypt”',
        },
      },
    },
    {
      heading: {
        zh: '钥匙空间与代价',
        en: 'Key space and its price',
      },
      body: {
        zh: [
          '把几种密码放进同一张表，差距才会显形。凯撒只有 25 把钥匙，DES 有 2⁵⁶ 把，AES-256 有 2²⁵⁶ 把：密钥每多一位，穷举的代价就翻一倍。',
        ],
        en: [
          'Put the ciphers in one table and the gap becomes obvious. Caesar has 25 keys, DES has 2⁵⁶, AES-256 has 2²⁵⁶: every extra key bit doubles the cost of brute force.',
        ],
      },
      aside: {
        label: { zh: '概念 · 钥匙空间 Key space', en: 'Concept · Key space' },
        text: {
          zh: '钥匙空间是所有可能钥匙的数量。穷举就是把每一把都试一遍：代价随钥匙数量线性增长，而钥匙数量随密钥位数指数增长。',
          en: 'Key space is the number of possible keys. Brute force tries each one, so its cost grows linearly with the number of keys — while that number grows exponentially with key length.',
        },
      },
      table: {
        caption: { zh: '表 1 · 四种密码的钥匙空间与穷举代价', en: 'Table 1 · Key space and brute-force cost' },
        columns: [
          { zh: '密码', en: 'Cipher' },
          { zh: '钥匙空间', en: 'Key space' },
          { zh: '穷举代价', en: 'Cost to brute force' },
        ],
        rows: [
          {
            cells: [
              { zh: '凯撒位移', en: 'Caesar shift' },
              { zh: '25 ≈ 2⁴·⁶', en: '25 ≈ 2⁴·⁶' },
              { zh: '数秒内试完，今天毫无安全性', en: 'Seconds to exhaust; no security today' },
            ],
            bar: 4.6,
            accent: true,
          },
          {
            cells: [
              { zh: 'DES', en: 'DES' },
              { zh: '2⁵⁶ ≈ 7.2×10¹⁶', en: '2⁵⁶ ≈ 7.2×10¹⁶' },
              { zh: '1998 年专用硬件 56 小时破解，已淘汰', en: 'Broken in 56 hours by 1998 hardware; retired' },
            ],
            bar: 56,
          },
          {
            cells: [
              { zh: 'AES-128', en: 'AES-128' },
              { zh: '2¹²⁸ ≈ 3.4×10³⁸', en: '2¹²⁸ ≈ 3.4×10³⁸' },
              { zh: '远超宇宙年龄，今天仍安全', en: 'Far beyond the age of the universe; still safe' },
            ],
            bar: 128,
          },
          {
            cells: [
              { zh: 'AES-256', en: 'AES-256' },
              { zh: '2²⁵⁶ ≈ 1.2×10⁷⁷', en: '2²⁵⁶ ≈ 1.2×10⁷⁷' },
              { zh: '远超太阳寿命，今天仍安全', en: 'Far beyond the sun’s lifetime; still safe' },
            ],
            bar: 256,
          },
        ],
        note: {
          zh: '凯撒位移今天毫无安全性；演示它是为了看清「钥匙、变换、穷举」三个零件怎么咬合。安全强度来自钥匙空间的大小，而不是算法看起来有多复杂。',
          en: 'A Caesar cipher has no security today. It is here to show how key, transformation and brute force fit together: strength comes from the size of the key space, not from how intricate the algorithm looks.',
        },
      },
      bodyAfter: {
        zh: [
          '现代对称加密早已不用位移。AES 把数据切成 128 位一块，做多轮替换与置换；ChaCha20 用加法、异或和移位。它们和凯撒的唯一共同点，是加密解密共用一把钥匙。',
          '钥匙空间决定了穷举的代价：25 把钥匙一眨眼就试完，2²⁵⁶ 把钥匙试到太阳熄灭也试不完。安全强度来自这个数字，而不是算法看起来有多复杂。',
        ],
        en: [
          'Modern symmetric encryption does not shift letters. AES splits data into 128-bit blocks and runs many rounds of substitution and permutation; ChaCha20 mixes with addition, XOR and rotation. Their only debt to Caesar is the single shared key.',
          'Key space sets the price of brute force: 25 keys fall in a blink, 2²⁵⁶ keys would outlast the sun. Security strength comes from that number, not from how intricate the algorithm looks.',
        ],
      },
    },
    {
      heading: {
        zh: 'Eve 就在线上',
        en: 'Eve is on the wire',
      },
      body: {
        zh: [
          '假设你找到一个信使，把钥匙交过去。公共信道上的窃听者（eavesdropper）——传统上叫 Eve——能看到你们传输的一切，包括那把钥匙。她不需要破解算法，复制一份就够了。',
          '所以我们需要一种奇怪的能力：双方在完全公开的信道上交谈，旁观者听得一清二楚，最后却能拥有一个只有他们知道的秘密。下一章的 Diffie–Hellman 就是干这个的。',
        ],
        en: [
          'Suppose you find a courier and hand the key over. Anyone listening on the public channel — Eve, traditionally — sees everything you transmit, including the key. She does not need to break the cipher; she copies it, and from then on she reads along with your friend.',
          'So we need something strange: two parties talking in the open, fully overheard, who still end up sharing a secret only they know. Diffie–Hellman, in the next chapter, is exactly that trick — without ever sending the secret.',
        ],
      },
      demoStep: {
        step: 4,
        label: {
          zh: '切到「被窃听」，看 Eve 抄走什么',
          en: 'Switch to “Tapped” and watch what Eve copies',
        },
      },
    },
    {
      heading: {
        zh: '绕不开的循环',
        en: 'A circular dependency',
      },
      body: {
        zh: [
          '麻烦出在开头。你要用同一把钥匙加密，就得先让对方拿到这把钥匙。可你怎么安全地把钥匙送过去？再用另一把钥匙加密？那另一把又怎么送？',
          '这就是密钥分发（key distribution）的死结：保护信道需要密钥，送密钥又需要一条已经被保护的信道。见面交换当然可以，但互联网上大多数对话，双方从没见过面。',
        ],
        en: [
          'The trouble starts at the beginning. To encrypt with one shared key, both sides need that key first. But how do you get it to the other side safely? Encrypt it with another key? Then that key needs delivering too, and the question moves one step back.',
          'This is the key distribution problem: protecting a channel needs a key, and sending the key needs an already protected channel. Meeting in person works, but most conversations on the internet begin between strangers who will never share a room.',
        ],
      },
      demoStep: {
        step: 5,
        label: {
          zh: '看演示的最后一步：死结',
          en: 'Jump to the demo’s last step: the deadlock',
        },
      },
    },
    {
      heading: {
        zh: '人一多，钥匙就爆炸',
        en: 'The key count explodes',
      },
      body: {
        zh: [
          '假设每两个人都需要一把独立的钥匙。3 个人要 3 把，10 个人要 45 把，1000 个人要 499500 把。每个人还得记住属于自己的那 999 把，丢一把就泄露一对对话。',
          '撤销更麻烦。同事离职、设备丢失、钥匙外泄，你都得通知所有相关的人换新钥匙，而旧密文仍然躺在那儿。规模一大，这套账本本身就成了风险。',
        ],
        en: [
          'Suppose every pair of people needs its own key. Three people need three keys, ten need forty-five, a thousand need 499,500. Each person must also track their own 999 of them, and losing one leaks exactly one conversation. That is the arithmetic of pairwise trust.',
          'Revocation is worse. Someone leaves, a laptop is stolen, a key leaks — you must tell everyone to switch, while the old ciphertexts sit there forever. At scale the bookkeeping itself becomes the risk, and it grows faster than the team that maintains it.',
        ],
      },
    },
  ],
  takeaway: {
    zh: '对称加密又快又好，唯一的前提是：你得先有一次安全的机会，把钥匙交到对方手里。',
    en: 'Symmetric encryption is fast and sound. Its only precondition is one safe moment in which to hand the key over.',
  },
  misconception: {
    zh: '「只要算法够复杂就安全」是误解。安全强度取决于钥匙空间与实现，而不是算法看起来有多复杂。',
    en: 'A common misconception is that a more intricate algorithm is automatically safer. Strength comes from key space and implementation, not from how clever the design looks.',
  },
  demoHint: {
    zh: '把位移从 +3 调到 +25，再切到「被窃听」，看 Eve 怎样在一毫秒内试完整个钥匙空间。',
    en: 'Move the shift from +3 to +25, then switch to “Tapped” and watch Eve exhaust the whole key space in a millisecond.',
  },
};

export default ch01;
