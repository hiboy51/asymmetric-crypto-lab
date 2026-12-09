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
          '它快得惊人。手机芯片每秒能处理上 GB 的数据，加密几乎不拖慢任何体验。也正因为如此，真正保护你聊天记录和银行卡号的，一直是对称加密。',
        ],
        en: [
          'Symmetric encryption uses one key to lock and the same key to unlock. AES and ChaCha20 are the workhorses, and they encrypt the overwhelming majority of the traffic you see online, from bank pages to chat apps, usually without you noticing.',
          'They are astonishingly fast. A phone chip moves gigabytes per second, so encryption barely registers in the experience. That is why your messages and card numbers are guarded by symmetric ciphers, not by the public-key maths in later chapters. Ciphers like AES protect most of what you send.',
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
    zh: '改一改共享密钥的位移量，再切换「安全信道 / 被窃听」，看 Eve 手里到底拿到了什么。',
    en: 'Change the shared-key shift, then switch between a safe channel and an eavesdropped one to see what Eve actually gets.',
  },
};

export default ch01;
