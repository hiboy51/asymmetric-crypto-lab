import type { ChapterCopy } from './types';

const ch04: ChapterCopy = {
  id: 'ch04',
  number: '04',
  kicker: { zh: '第 04 章 · RSA', en: 'Chapter 04 · RSA' },
  title: {
    zh: '一把谁都能扣上的锁',
    en: 'A lock anyone can snap shut',
  },
  lede: {
    zh: 'RSA 把上锁的权利发给全世界，只把开锁的权利留在自己手里。它赌的是一件很朴素的事：乘起来容易，拆回去难。',
    en: 'RSA hands the ability to lock to the whole world and keeps only the ability to open. It bets on something simple: multiplying is easy, pulling apart is not.',
  },
  demoAfterSection: 2,
  sections: [
    {
      heading: {
        zh: '乘法容易，分解难',
        en: 'Multiplying is easy, factoring is not',
      },
      body: {
        zh: [
          '61 乘 53 等于 3233，心算几秒。反过来，给你 3233，问它是哪两个质数乘出来的，就只能一个个试。这两个方向的不对称，就是 RSA 的全部地基。',
          '数字一大，差距变成天堑。两个 1024 位的质数相乘，笔记本瞬间完成；把乘积分解回去，用今天最好的算法和机器也做不到，而且这件事已经难了几十年。',
        ],
        en: [
          '61 times 53 is 3233, a few seconds of mental arithmetic. Hand someone 3233 and ask which two primes multiply to it, and they have to search. That asymmetry is the whole foundation of RSA, and it survives at enormous size.',
          'Scale up and the gap becomes a chasm. Multiplying two 1024-bit primes takes a laptop no time at all; factoring the product back is out of reach for the best algorithms and machines we have, and has been for decades.',
        ],
      },
      callout: {
        tone: 'note',
        title: { zh: '靠的是成本，不是证明', en: 'Cost, not proof' },
        text: {
          zh: 'RSA 从未被证明安全。它只是把破解的成本推到了没人愿意付的高度，而这个高度取决于数字有多大、实现有没有漏洞。',
          en: 'RSA has never been proved secure. It just pushes the cost of breaking it out of reach, and that height depends on the size of the numbers and the quality of the implementation.',
        },
      },
    },
    {
      heading: {
        zh: '公钥上锁，私钥开锁',
        en: 'Public key locks, private key opens',
      },
      body: {
        zh: [
          'RSA 生成三样东西：公开的模数 n（两个大质数的乘积）、公开的指数 e、私密的指数 d。公钥是 (n, e)，私钥是 (n, d)，两把钥匙分工明确，不能互换。',
          '加密时把消息当成数字 m，算 m 的 e 次方除以 n 的余数，得到密文 c。只有掌握 d 的人能还原回去。d 由那两个质数算出，所以谁分解了 n，谁就拿到了钥匙。',
        ],
        en: [
          'RSA produces three things: a public modulus n (the product of two large primes), a public exponent e, and a private exponent d. The public key is (n, e); the private key is (n, d), and only d can open what e closed.',
          'Encryption treats the message as a number m and computes m to the power e modulo n, giving c. Only the holder of d can undo it. Since d is derived from the primes, whoever factors n obtains the key, which is why the size of n is the whole security argument.',
        ],
      },
      formula: {
        zh: 'c \\equiv m^{e} \\pmod{n} \\qquad m \\equiv c^{d} \\pmod{n}',
        en: 'c \\equiv m^{e} \\pmod{n} \\qquad m \\equiv c^{d} \\pmod{n}',
      },
    },
    {
      heading: {
        zh: '用玩具数字走一遍',
        en: 'Walking through with toy numbers',
      },
      body: {
        zh: [
          '取 p=61、q=53，得到 n=3233，而 φ(n)=60×52=3120。选 e=17，它和 3120 互质；再算出 d=2753，恰好满足 17×2753 除以 3120 余 1。',
          '消息 m=65，加密得到 2790。用 d 解密，2790 的 2753 次方除以 3233 又回到 65。整个过程只有整数乘法和取余，没有任何「藏」的动作。',
        ],
        en: [
          'Take p = 61 and q = 53. Then n = 3233 and φ(n) = 60 × 52 = 3120. Choose e = 17, which is coprime to 3120, and compute d = 2753, since 17 × 2753 leaves remainder 1 modulo 3120.',
          'The message m = 65 encrypts to 2790. Decrypting with d returns 65. There is nothing hidden here, only integer multiplication and remainders, yet the same three lines of arithmetic scale to a modulus with 617 digits; only the numbers get bigger.',
        ],
      },
      formula: {
        zh: 'd \\equiv e^{-1} \\pmod{\\varphi(n)}',
        en: 'd \\equiv e^{-1} \\pmod{\\varphi(n)}',
      },
      callout: {
        tone: 'warn',
        title: { zh: '3233 一秒钟就没了', en: '3233 falls in a second' },
        text: {
          zh: '在控制台里一行代码就能分解 n=3233。演示用它，是因为它小到能看懂，不是因为它安全。',
          en: 'One line in a browser console factors n = 3233. The demo uses it because it is small enough to read, not because it is safe.',
        },
      },
    },
    {
      demoStep: {
        step: 0,
        slot: 'sign',
        label: { zh: '打开演示的「数字签名」模式', en: 'Open the demo in signature mode' },
      },
      heading: {
        zh: '签名：把钥匙反过来用',
        en: 'Signing: running the keys backwards',
      },
      body: {
        zh: [
          '签名时顺序颠倒：用私钥 d 处理，用公钥 e 验证。任何拿到 (n, e) 的人都能确认：这条消息确实由 d 的持有者发出，而且内容没有被改过。',
          '在这组数字里，65 用 d 处理得到 588；把 588 用 e 处理，又回到 65。别人算不出 588，因为那需要 d。签名不隐藏内容，它只证明来源。',
        ],
        en: [
          'A signature flips the order: process with the private exponent d, verify with the public exponent e. Anyone holding (n, e) can confirm that the d-holder produced it and that the text is unchanged. The public key proves; it does not open other messages.',
          'With these numbers, 65 processed by d gives 588; running 588 through e returns 65. Nobody else can produce 588, because that needs d. A signature hides nothing; it attests, and that distinction matters more than it looks. Confidentiality and proof are separate jobs.',
        ],
      },
    },
    {
      demoJump: {
        zh: '回到演示，对照加解密与签名两种模式',
        en: 'Back to the demo and compare the two modes',
      },
      heading: {
        zh: '教科书 RSA 不能直接用',
        en: 'Textbook RSA is not enough',
      },
      body: {
        zh: [
          '上面这套叫教科书 RSA（textbook RSA），它有两个致命毛病。第一是确定性：同样的 m 永远得到同样的 c，攻击者可以拿猜测去比对密文。',
          '第二是可乘性：c1 乘 c2 解密后正好是 m1 乘 m2，攻击者能把密文拼起来做手脚。修法是加随机填充：加密用 OAEP，签名用 PSS，让同样的输入每次产出都不同。',
        ],
        en: [
          'What we just did is textbook RSA, and it has two fatal properties. First, it is deterministic: the same m always yields the same c, so an attacker can match guesses against it. Guessing a name or a status code becomes a lookup.',
          'Second, it is multiplicable: decrypting c1 × c2 gives m1 × m2, so ciphertexts can be spliced. The fix is randomised padding, OAEP for encryption and PSS for signatures, so repeated plaintexts never produce the same bytes twice. Randomness is doing real work here.',
        ],
      },
      callout: {
        tone: 'note',
        title: { zh: '真实的 2048 位有多长', en: 'How long 2048 bits really is' },
        text: {
          zh: '真实的 RSA-2048，n 是一个 617 位的十进制数，写出来比这段文字还长。没有人手算它，也不应该手算。',
          en: 'A real RSA-2048 modulus is 617 decimal digits long, longer than this paragraph. Nobody computes it by hand, and nobody should.',
        },
      },
    },
  ],
  takeaway: {
    zh: 'RSA 把上锁的权利交给所有人，把开锁的权利留给私钥；它的安全性押在「分解 n 很难」上。',
    en: 'RSA gives everyone the ability to lock and leaves the key to open with the owner. Its security rests on factoring n being hard.',
  },
  misconception: {
    zh: '「签名就是加密」只说对了一半。数学形式相似，但签名不保密内容，还需要哈希和 PSS 填充，验证流程也完全不同。',
    en: 'Signing is not just encryption in reverse. The maths looks similar, but a signature conceals nothing, needs hashing and PSS padding, and is verified by a different procedure.',
  },
  demoHint: {
    zh: '先把 65 加密成 2790 再解回去；然后把两个指数的角色对调，看看签名是怎么冒出来的。',
    en: 'Encrypt 65 to 2790 and decrypt it back. Then swap the two exponents and watch a signature appear.',
  },
};

export default ch04;
