import type { ChapterCopy } from './types';

const ch01: ChapterCopy = {
  id: 'ch01',
  number: '01',
  kicker: { zh: '对称加密 · Symmetric encryption', en: 'Symmetric encryption' },
  title: {
    zh: '一把钥匙，两个陌生人',
    en: 'One key, two strangers',
  },
  lede: {
    zh: '对称加密是今天真正在用的东西：快、便宜、扛得住海量数据。麻烦只有一个，两个人得先有同一把钥匙，而他们往往从没见过面。',
    en: 'Symmetric encryption does the real work today: fast, cheap, and fine with huge amounts of data. Its one problem is that both sides need the same key first, and they have usually never met.',
  },
  demoAfterSection: 2,
  sections: [
    {
      heading: {
        zh: '一把钥匙，锁也开锁',
        en: 'One key locks and unlocks',
      },
      body: {
        zh: [
          '对称加密（symmetric encryption）只有一把钥匙，加密用它，解密也用它。AES 和 ChaCha20 都属于这一类，网页上的流量绝大多数由它们加密。',
          'AES 的每一轮都是固定的几步替换和移位，CPU 甚至内置了专用指令（AES-NI）。在手机上加密几个 GB 的数据，几乎感觉不到变慢。',
        ],
        en: [
          'Symmetric encryption has a single key: the same one encrypts and decrypts. AES and ChaCha20 belong to this family, and they protect most of the traffic you load every day, from bank pages to chat apps.',
          'Each AES round is a fixed sequence of substitutions and shifts, and modern CPUs even ship instructions for it (AES-NI). Encrypting a few gigabytes on a phone barely shows up in the clock or the battery. That speed is why the data itself is never encrypted with a public-key cipher.',
        ],
      },
      aside: {
        label: { zh: '分工 · Division of labour', en: 'Division of labour' },
        text: {
          zh: '非对称算法（也就是公钥算法）负责开头：协商密钥、验证身份。对称算法负责后面全部的数据。两者不是替代关系。',
          en: 'Public-key algorithms handle the opening: agreeing on a key, checking an identity. Symmetric ciphers carry the rest. Neither replaces the other.',
        },
      },
    },
    {
      heading: {
        zh: '加密就是按规则改写',
        en: 'Encryption is a rule, run both ways',
      },
      body: {
        zh: [
          '加密不藏东西。它按一条明确的规则，把明文改写成密文；解密就是把同一条规则倒过来执行。规则里那个可以更换的参数，就是钥匙。换掉它，整段输出都不一样。',
          '要求也就两条：没有钥匙时还原不回来，有钥匙时立刻还原。算法可以完全公开，安全性全部押在钥匙上，Kerckhoffs 在 1883 年就这么写了。',
          '对称的意思是同一把钥匙干两件事。这套办法本身不低级，它只是有个送货问题：钥匙怎么安全送到对方手里？第 4 节再算这笔账，从钥匙的数量说起。',
        ],
        en: [
          'Encryption does not hide anything. It rewrites plaintext into ciphertext by a stated rule, and decryption runs that rule backwards. The parameter you can change is the key. Swap it and the output changes completely.',
          'That leaves two requirements: without the key, reversal must be impractical; with it, instant. The algorithm can be fully public, because all the security sits in the key. Kerckhoffs wrote that rule down in 1883.',
          'Symmetric means one key does both jobs. Nothing about that is crude; it just has a delivery problem. How do you get the key to the other side safely? The next section does the arithmetic.',
        ],
      },
      aside: {
        label: { zh: 'Kerckhoffs 原则 · 算法公开，钥匙保密', en: 'Kerckhoffs’s principle' },
        text: {
          zh: '安全性不该依赖「别人不知道算法」。算法公开，钥匙保密，这条规矩一百多年前就定下来了。',
          en: 'Security should not depend on the attacker not knowing the method. Publish the algorithm, keep the key. Auguste Kerckhoffs wrote that down in 1883.',
        },
      },
    },
    {
      heading: {
        zh: '凯撒位移：25 把钥匙',
        en: 'Caesar: twenty-five keys',
      },
      body: {
        zh: [
          '凯撒位移（Caesar cipher）把每个字母往后挪 k 位，越过 Z 就回到 A。两千年前的军队用它传令，今天只适合当教具：每一步都能手算。',
          '钥匙只有 25 把。字母表 26 个字母，挪 0 位和挪 26 位都等于没动，所以真正不同的位移是 1 到 25。25 次尝试，人眨眨眼就试完了。',
        ],
        en: [
          'The Caesar cipher moves every letter k places forward and wraps from Z back to A. Armies used it two thousand years ago. Today it is only good as a teaching aid, because you can check every step by hand.',
          'There are only 25 keys. With 26 letters, shifting by 0 or by 26 changes nothing, so the distinct shifts are 1 through 25. Twenty-five tries is a coffee break for a person and a microsecond for a machine.',
        ],
      },
      demoStep: {
        step: 2,
        label: {
          zh: '把位移调到 +3，按「加密」',
          en: 'Set the shift to +3 and press “Encrypt”',
        },
      },
    },
    {
      heading: {
        zh: '钥匙多了会怎样',
        en: 'What more keys buy',
      },
      body: {
        zh: [
          '把几种密码放进一张表，差距一眼就出来。凯撒 25 把钥匙，DES 是 2⁵⁶，AES-256 是 2²⁵⁶。密钥每多一位，穷举的代价就翻一倍。',
        ],
        en: [
          'Put a few ciphers side by side and the gap shows. Caesar has 25 keys, DES has 2⁵⁶, AES-256 has 2²⁵⁶. Every extra key bit doubles the work for anyone trying to guess.',
        ],
      },
      aside: {
        label: { zh: '概念 · 钥匙空间 Key space', en: 'Concept · Key space' },
        text: {
          zh: '钥匙空间是所有可能的钥匙。穷举就是把每一把都试一遍，代价随钥匙数量线性增长；而钥匙数量随密钥位数指数增长。',
          en: 'Key space is the set of all possible keys. Brute force tries each one, so the cost grows linearly with the number of keys, while that number grows exponentially with key length.',
        },
      },
      table: {
        caption: { zh: '表 1 · 钥匙空间与穷举代价', en: 'Table 1 · How many keys, and what trying them costs' },
        columns: [
          { zh: '密码', en: 'Cipher' },
          { zh: '钥匙空间', en: 'Keys' },
          { zh: '穷举要多久', en: 'Time to try them all' },
        ],
        rows: [
          {
            cells: [
              { zh: '凯撒位移', en: 'Caesar shift' },
              { zh: '25 ≈ 2⁴·⁶', en: '25 ≈ 2⁴·⁶' },
              { zh: '几秒钟试完，今天毫无安全性', en: 'Seconds; no security today' },
            ],
            bar: 4.6,
            accent: true,
          },
          {
            cells: [
              { zh: 'DES', en: 'DES' },
              { zh: '2⁵⁶ ≈ 7.2×10¹⁶', en: '2⁵⁶ ≈ 7.2×10¹⁶' },
              { zh: '1998 年专用硬件 56 小时破掉，已淘汰', en: 'Broken in 56 hours by 1998 hardware; retired' },
            ],
            bar: 56,
          },
          {
            cells: [
              { zh: 'AES-128', en: 'AES-128' },
              { zh: '2¹²⁸ ≈ 3.4×10³⁸', en: '2¹²⁸ ≈ 3.4×10³⁸' },
              { zh: '比宇宙年龄还长，今天安全', en: 'Longer than the age of the universe' },
            ],
            bar: 128,
          },
          {
            cells: [
              { zh: 'AES-256', en: 'AES-256' },
              { zh: '2²⁵⁶ ≈ 1.2×10⁷⁷', en: '2²⁵⁶ ≈ 1.2×10⁷⁷' },
              { zh: '比太阳寿命还长，今天安全', en: 'Longer than the Sun’s lifetime' },
            ],
            bar: 256,
          },
        ],
        note: {
          zh: '凯撒今天没有安全性。用它演示，只因为三个零件都看得见：钥匙、改写、穷举。决定强度的是钥匙空间的大小；算法看着绕不绕，没什么用。',
          en: 'A Caesar cipher has no security today. It is here because the three parts are visible: key, transformation, brute force. Strength comes from the size of the key space, not from how clever the design looks.',
        },
      },
      bodyAfter: {
        zh: [
          '现代对称加密不再挪字母。AES 把数据切成 128 位一块，做多轮替换和置换；ChaCha20 用加法、异或和移位。和凯撒的共同点只剩一条：一把钥匙。',
          '钥匙空间决定穷举要多久：25 把一眨眼，2²⁵⁶ 把试到太阳熄灭也试不完。安全性来自这个数字的大小，和算法设计得漂不漂亮关系不大。',
        ],
        en: [
          'Modern ciphers do not shift letters. AES cuts data into 128-bit blocks and runs many rounds of substitution and permutation; ChaCha20 mixes with addition, XOR and rotation. The only thing they share with Caesar is the single key.',
          'Key space sets the price of brute force: 25 keys fall in a blink, 2²⁵⁶ would outlast the Sun. Security comes from that number, and only loosely from how elegant the design is. A clever design with a small space is still cheap to break.',
        ],
      },
    },
    {
      heading: {
        zh: 'Eve 在线上听',
        en: 'Eve is listening',
      },
      body: {
        zh: [
          '假设你找了个信使，把钥匙交过去。公共信道上有人听着，传统上叫 Eve，她能看见你发的一切，包括那把钥匙。她不用破解，抄一份就够了。',
          '所以要找一种奇怪的办法：两个人在完全公开的信道上说话，旁边有人全程录音，最后却拥有一个只有他俩知道的秘密。第 3 章讲这个办法。',
        ],
        en: [
          'Suppose you send the key by courier. Someone is listening on the public channel, traditionally called Eve, and she sees everything you transmit, the key included. She does not need to break anything; she copies it.',
          'So we need something odd: two people talking in the open, recorded the whole time, who still end up with a secret only they know. Chapter 3 builds that out of paint, then out of numbers.',
        ],
      },
      demoStep: {
        step: 4,
        label: {
          zh: '切到「被窃听」，看 Eve 记下了什么',
          en: 'Switch to “Tapped” and see what Eve writes down',
        },
      },
    },
    {
      heading: {
        zh: '钥匙怎么送过去',
        en: 'How to deliver the key',
      },
      body: {
        zh: [
          '麻烦在开头。要用同一把钥匙加密，先得让对方拿到它。可怎么安全地送？用另一把钥匙加密再送？那另一把又怎么送？问题原样退后一步。',
          '这就是密钥分发（key distribution）的死结：保护信道要有钥匙，送钥匙又要一条已经保护好的信道。见面交换可以，但网上大多数对话，双方从没见过。',
        ],
        en: [
          'The trouble is at the start. To encrypt with one shared key, the other side must already have it. How do you send it safely? Encrypt it with another key? Then that key needs sending too, and the problem moves back one step.',
          'That is the key distribution problem: protecting a channel needs a key, and delivering the key needs a channel that is already protected. Meeting in person works, but most conversations online start between strangers. There is no safe first move.',
        ],
      },
      demoStep: {
        step: 5,
        label: {
          zh: '跳到演示最后一步：死结',
          en: 'Jump to the last step: the deadlock',
        },
      },
    },
    {
      heading: {
        zh: '人多了，钥匙不够用',
        en: 'More people, more keys',
      },
      body: {
        zh: [
          '两个人用一把，三个人要三把，十个人要 45 把。一千个人呢？499500 把。每个人还要管住自己那 999 把，丢一把就漏掉一段对话。',
          '换钥匙更麻烦。有人离职、电脑被偷、钥匙外泄，你都得通知一圈人，挨个换。旧密文还躺在服务器上，换钥匙救不了已经泄露的部分。',
        ],
        en: [
          'Two people need one key; three need three; ten need forty-five. A thousand people need 499,500. Each of them also has to look after 999 keys, and losing one leaks one conversation. The count grows with the square of the headcount.',
          'Changing keys is worse. Someone leaves, a laptop is stolen, a key leaks, and you have to tell everyone. Old ciphertexts sit on servers forever, and a new key cannot rescue what already leaked. Rotation is a project, not a click.',
        ],
      },
    },
  ],
  takeaway: {
    zh: '对称加密又快又便宜，前提是两个人先有同一把钥匙。这件事在公开网络上很难做到。',
    en: 'Symmetric encryption is fast and cheap, as long as both sides already share a key. On a public network, that is the hard part.',
  },
  misconception: {
    zh: '有人以为对称加密过时了。加密数据的还是它；公钥算法只在开头协商密钥、验证身份，慢得多。',
    en: 'Some people think symmetric encryption is obsolete. It still encrypts the data; public-key algorithms only agree on keys and check identities at the start, and they are far slower.',
  },
  demoHint: {
    zh: '把位移从 +3 拉到 +25，再切到「被窃听」，看 Eve 怎样一下试完整个钥匙空间。',
    en: 'Drag the shift from +3 to +25, then switch to “Tapped” and watch Eve walk the whole key space in one go.',
  },
};

export default ch01;
