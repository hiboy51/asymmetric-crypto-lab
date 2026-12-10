import type { ChapterCopy } from './types';

const ch04: ChapterCopy = {
  id: 'ch04',
  number: '04',
  kicker: { zh: 'RSA · 公开的锁', en: 'RSA' },
  title: {
    zh: '把锁发给所有人',
    en: 'Hand out the lock, keep the key',
  },
  lede: {
    zh: 'RSA 让任何人都能上锁，只有你能开。它靠一件朴素的事：两个质数乘起来很快，把乘积拆回去很慢，数字一大就慢到不值得。',
    en: 'RSA lets anyone lock a message and only you open it. The trick is simple: multiplying two primes is fast, pulling the product apart is slow, and at scale it is too slow to bother.',
  },
  demoAfterSection: 2,
  sections: [
    {
      heading: {
        zh: '乘法容易，分解难',
        en: 'Easy to multiply, hard to factor',
      },
      body: {
        zh: [
          '61 乘 53 等于 3233，心算几秒。反过来给你 3233，问它是哪两个质数乘出来的，就得一个一个试。这两个方向的不对称，就是 RSA 的地基。',
          '数字一大，差距变成天堑。两个 1024 位质数相乘，笔记本瞬间就能完成；把乘积分解回去，今天最好的算法和机器也做不到，而且已经几十年做不到。',
        ],
        en: [
          '61 times 53 is 3233, a few seconds of mental arithmetic. Give someone 3233 and ask which two primes produced it, and they have to search. That gap between the two directions is the foundation of RSA.',
          'Scale it up and the gap turns into a wall. Multiplying two 1024-bit primes takes a laptop no time; factoring the product back is beyond the best algorithms and machines we have. That has held for decades.',
        ],
      },
      callout: {
        tone: 'note',
        title: { zh: '靠成本，不靠证明', en: 'Cost, not proof' },
        text: {
          zh: 'RSA 没有被证明无法攻破。它只是把破译的代价抬到了没人愿意付的高度，而这个高度取决于数有多大、实现有没有漏。',
          en: 'No one has proved RSA unbreakable. It just lifts the cost of breaking it above what anyone will pay, and that height depends on the size of the numbers and on the implementation.',
        },
      },
    },
    {
      heading: {
        zh: '公钥加密，私钥解密',
        en: 'Public key encrypts, private key decrypts',
      },
      body: {
        zh: [
          'RSA 生成三样东西：模数 n，是两个大质数的乘积；公开指数 e；私密指数 d。公钥是 (n, e)，私钥是 (n, d)，两把钥匙不能互换。',
          '加密把消息当成数字 m，算 m 的 e 次方除以 n 的余数，得到 c。只有拿着 d 的人能还原。d 由那两个质数算出来，所以谁分解了 n，谁就拿到了钥匙。',
        ],
        en: [
          'RSA produces three things: a modulus n, the product of two large primes; a public exponent e; and a private exponent d. The public key is (n, e); the private key is (n, d). The two are not interchangeable.',
          'Encryption treats the message as a number m, computes m to the power e modulo n, and calls the result c. Only the holder of d can undo it. Since d comes from the two primes, whoever factors n gets the key.',
        ],
      },
      formula: {
        zh: 'c \\equiv m^{e} \\pmod{n} \\qquad m \\equiv c^{d} \\pmod{n}',
        en: 'c \\equiv m^{e} \\pmod{n} \\qquad m \\equiv c^{d} \\pmod{n}',
      },
    },
    {
      heading: {
        zh: '用 61 和 53 走一遍',
        en: 'Walk through with 61 and 53',
      },
      body: {
        zh: [
          '取 p=61、q=53，n=3233，φ(n)=60×52=3120。选 e=17，它和 3120 互质；再算 d=2753，因为 17×2753 除以 3120 余 1。',
          '消息 m=65，加密得到 2790。用 d 解密，2790²⁷⁵³ mod 3233 又回到 65。全程只有整数乘法和取余，没有一步在藏东西。',
        ],
        en: [
          'Take p = 61 and q = 53. Then n = 3233 and φ(n) = 60 × 52 = 3120. Choose e = 17, which shares no factor with 3120, and compute d = 2753, because 17 × 2753 leaves remainder 1 modulo 3120.',
          'The message m = 65 encrypts to 2790. Decrypting with d runs 2790^2753 mod 3233 and returns 65. Nothing is hidden at any point; it is all multiplication and remainders, and the same three lines work at any size.',
        ],
      },
      formula: {
        zh: 'd \\equiv e^{-1} \\pmod{\\varphi(n)}',
        en: 'd \\equiv e^{-1} \\pmod{\\varphi(n)}',
      },
      callout: {
        tone: 'warn',
        title: { zh: '3233 一秒就没了', en: '3233 falls instantly' },
        text: {
          zh: '在浏览器控制台里写一行代码就能分解 3233。演示用它，是因为它小到能看懂，不是因为它安全。',
          en: 'One line in a browser console factors 3233. The demo uses it because it is small enough to read, not because it is safe.',
        },
      },
    },
    {
      demoStep: {
        step: 0,
        slot: 'sign',
        label: { zh: '切到「数字签名」模式，从 p 和 q 开始', en: 'Switch to signature mode and start at p and q' },
      },
      heading: {
        zh: '签名把顺序倒过来',
        en: 'Signatures run it backwards',
      },
      body: {
        zh: [
          '签名时顺序反过来，用私钥 d 处理，用公钥 e 验证。任何拿到 (n, e) 的人都能确认：这条消息来自 d 的持有者，而且没被改过。验证只需要公开的信息。',
          '这组数字里，65 用 d 处理得到 588；588 用 e 处理，回到 65。别人算不出 588，因为那要 d。签名不隐藏内容，它只证明是谁发的。',
        ],
        en: [
          'Signing reverses the order: process with the private exponent d, verify with the public exponent e. Anyone holding (n, e) can confirm that the d-holder produced the message and that it is unchanged. Verification needs only public data.',
          'With these numbers, 65 through d gives 588; 588 through e returns 65. Nobody else can produce 588, because that takes d. A signature hides nothing; it says who sent the message. Anyone can check it; only the key holder can produce it.',
        ],
      },
    },
    {
      demoJump: {
        zh: '回到演示，对照「加解密」和「数字签名」两种模式',
        en: 'Back to the demo: compare encryption and signature modes',
      },
      heading: {
        zh: '教科书 RSA 的毛病',
        en: 'What textbook RSA gets wrong',
      },
      body: {
        zh: [
          '这套做法叫教科书 RSA（textbook RSA），有两个毛病。第一是确定性：同样的 m 永远得到同样的 c，攻击者可以拿猜测一个个比对。',
          '第二是可乘性：c1 乘 c2 解密后等于 m1 乘 m2，密文能被拼起来做手脚。修法是加随机填充，加密用 OAEP，签名用 PSS，同样输入每次结果都不同。',
        ],
        en: [
          'That is textbook RSA, and it has two problems. The first is determinism: the same m always gives the same c, so an attacker can test guesses against it. A name becomes a lookup table.',
          'The second is multiplicability: decrypting c1 × c2 gives m1 × m2, so ciphertexts can be spliced together. Randomised padding fixes it: OAEP for encryption, PSS for signatures, so the same input never repeats. The padding is not decoration.',
        ],
      },
      callout: {
        tone: 'note',
        title: { zh: '真实的 2048 位有多长', en: 'How long 2048 bits really is' },
        text: {
          zh: '真实的 RSA-2048，n 是 617 位十进制数，比这段文字还长。没有人手算它，也不该有人手算。',
          en: 'A real RSA-2048 modulus is 617 decimal digits, longer than this paragraph. Nobody computes it by hand, and nobody should.',
        },
      },
    },
  ],
  takeaway: {
    zh: 'RSA 把上锁的权利公开，把开锁的权利留给私钥。它的安全押在分解 n 很难上。',
    en: 'RSA publishes the ability to lock and keeps the ability to open. Its safety rests on factoring n being hard.',
  },
  misconception: {
    zh: '「签名就是加密」只对一半。数学形式像，但签名不保密，要配哈希和 PSS 填充，验证流程也不一样。',
    en: 'Signing is not encryption in reverse. The arithmetic looks similar, but a signature conceals nothing, needs hashing and PSS padding, and is verified differently.',
  },
  demoHint: {
    zh: '先把 65 加密成 2790，再解回去；切到「数字签名」看 588 怎么来；最后点「生成 2048 位密钥」，看看真实密文有多长。',
    en: 'Encrypt 65 to 2790 and decrypt it back. Switch to signature mode to see where 588 comes from, then generate a real 2048-bit key and look at the ciphertext length.',
  },
};

export default ch04;
