import type { ChapterCopy } from './types';

const ch01: ChapterCopy = {
  id: 'ch01',
  number: '01',
  kicker: { zh: '第 01 章 · 对称加密', en: 'Chapter 01 · Symmetric encryption' },
  title: {
    zh: '同一把钥匙，怎么交到对方手里',
    en: 'One key, and no safe way to hand it over',
  },
  lede: {
    zh: '对称加密又快又稳，是今天真正干活的那一个。它只有一个前提：两个人得先拥有同一把钥匙——而这件事在公开网络上出奇地难。',
    en: 'Symmetric encryption is fast, sturdy, and does most of the real work today. It has one precondition: both sides must already hold the same key. On a public network, that is the hard part.',
  },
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
      callout: {
        tone: 'note',
        title: { zh: '分工', en: 'The division of labour' },
        text: {
          zh: '非对称算法负责开头——协商密钥、验证身份；对称算法负责干活——加密真正的数据。两套东西不是替代关系。',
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
          '它只要求两件事：不知道钥匙时还原不了，知道钥匙时能立刻还原。算法本身可以是公开的——安全性全部押在钥匙上，这条原则以 19 世纪密码学家柯克霍夫（Kerckhoffs）命名。',
          '对称就是加密与解密共用同一把钥匙。它并不「低级」，只是必须先解决一个问题：怎么把钥匙交给对方。',
        ],
        en: [
          'Encryption does not hide content; it rewrites plaintext into ciphertext by an explicit rule, and decryption runs that rule backwards. The dial inside the rule is the key.',
          'Two requirements follow: without the key it must be impractical to reverse, and with the key it must be instant. The algorithm itself can be public, because the security rides entirely on the key — a principle named after the 19th-century cryptographer Kerckhoffs.',
          'Symmetric means one key does both jobs. It is not a weaker idea; it simply has a delivery problem: how do you get the key to the other side?',
        ],
      },
    },
    {
      heading: {
        zh: '为什么演示用「位移」',
        en: 'Why the demo shifts letters',
      },
      body: {
        zh: [
          '这一章的演示用的是凯撒位移（Caesar cipher）：每个字母往后挪 k 位，越过 Z 绕回 A。它有两千年历史，选它只是因为每一步都能在脑子里验证，不需要计算机。',
          '对称加密本身并不使用位移。真实的 AES 把数据切成 128 位一块，做多轮替换与置换；ChaCha20 用加法、异或和移位。它们与「挪字母」唯一的共同点，就是加密解密共用一把钥匙。',
          '为什么只有 25 把钥匙？字母表有 26 个字母，位移 0 和 26 都等于「没动」，所以真正不同的位移是 1 到 25。25 把钥匙，人一眼就能试完，计算机几微秒——这就是它只配当教具的原因。',
          '把同样的穷举思路搬到 AES-256：钥匙有 2²⁵⁶ ≈ 1.16×10⁷⁷ 把，试完所需的能量超过太阳的一生。安全强度来自钥匙空间的大小，而不是算法看起来有多复杂。',
        ],
        en: [
          'The demo uses a Caesar cipher: move every letter k places forward, wrapping from Z back to A. It is two thousand years old, and it is here only because you can verify every step in your head without a computer.',
          'Symmetric encryption itself does not shift letters. AES splits data into 128-bit blocks and runs many rounds of substitution and permutation; ChaCha20 mixes with addition, XOR and rotation. The only thing they share with letter-shifting is the single shared key.',
          'So why exactly 25 keys? The alphabet has 26 letters, and shifts 0 and 26 leave the text unchanged, so the distinct shifts are 1 through 25. A person can try all 25 at a glance, and a computer in microseconds — which is why this cipher is a teaching aid, not a tool.',
          'Apply the same brute force to AES-256 and the key space is 2²⁵⁶ ≈ 1.16×10⁷⁷ keys, more guesses than the sun has years of energy to pay for. Security comes from the size of the key space, not from how clever the algorithm looks.',
        ],
      },
      callout: {
        tone: 'note',
        title: { zh: '别把教具当工具', en: 'A teaching aid, not a tool' },
        text: {
          zh: '凯撒位移今天毫无安全性，任何在线工具一秒就能破。演示它的目的，是让你看清「钥匙、加密、穷举」这三个零件怎么咬合。',
          en: 'A Caesar cipher has no security today; any online tool breaks it in a second. It is here so you can see how the three parts — key, transformation, brute force — fit together.',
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
    {
      heading: {
        zh: 'Eve 就在线上',
        en: 'Eve is on the wire',
      },
      body: {
        zh: [
          '假设你找到一个信使，把钥匙交过去。公共信道上的窃听者（eavesdropper）——传统上叫 Eve——能看到你们传输的一切，包括那把钥匙。她不需要破解算法，复制一份就够了。',
          '所以我们需要一种奇怪的能力：双方在完全公开的信道上交谈，旁观者听得一清二楚，最后却能拥有一个只有他们知道的秘密。第 3 章的 Diffie–Hellman 就是干这个的。',
        ],
        en: [
          'Suppose you find a courier and hand the key over. Anyone listening on the public channel — Eve, traditionally — sees everything you transmit, including the key. She does not need to break the cipher; she copies it, and from then on she reads along with your friend.',
          'So we need something strange: two parties talking in the open, fully overheard, who still end up sharing a secret only they know. That sounds like a contradiction, and chapter 3 is about exactly that trick, without ever sending the secret.',
        ],
      },
      callout: {
        tone: 'warn',
        title: { zh: '对称加密没有被淘汰', en: 'Symmetric encryption is not obsolete' },
        text: {
          zh: '它只是需要一个安全的开头，而这个开头由公钥算法提供。后面每一章讲的技术，最终都是为了让对称加密能安全地开始。',
          en: 'It just needs a safe start, and public-key algorithms provide one. Every technique in the following chapters exists so that symmetric encryption can begin safely.',
        },
      },
    },
  ],
  takeaway: {
    zh: '对称加密又快又好，唯一的前提是：你得先有一次安全的机会，把钥匙交到对方手里。',
    en: 'Symmetric encryption is fast and sound. Its only precondition is one safe moment in which to hand the key over.',
  },
  misconception: {
    zh: '「对称加密已经过时」是误解。它反而是真正干活的那一个；公钥算法只用来协商密钥和验证身份，代价高、速度慢。',
    en: 'The idea that symmetric encryption is obsolete is backwards. It does the actual work; public-key algorithms only agree on keys and check identities, at much higher cost.',
  },
  demoHint: {
    zh: '把位移从 +1 调到 +25，再切到「被窃听」，看 Eve 怎样在一毫秒内试完整个钥匙空间。',
    en: 'Move the shift from +1 to +25, then switch to “Tapped” and watch Eve exhaust the whole key space in a millisecond.',
  },
};

export default ch01;
