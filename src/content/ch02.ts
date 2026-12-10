import type { ChapterCopy } from './types';

const ch02: ChapterCopy = {
  id: 'ch02',
  number: '02',
  kicker: { zh: '第 02 章 · 模运算', en: 'Chapter 02 · Modular arithmetic' },
  title: {
    zh: '时钟上的算术，和一条单行道',
    en: 'Arithmetic on a clock, and a road that runs one way',
  },
  lede: {
    zh: '公钥密码的全部原材料，是一种「正着算很容易、反着算极难」的运算。它的舞台是一块很大的表盘，而它的秘密只是一个方向的成本远高于另一个方向。',
    en: 'The raw material of every public-key system is an operation that is cheap to run forward and brutally expensive to run backward. Its stage is a very large clock face, and its secret is a difference in cost.',
  },
  demoAfterSection: 2,
  sections: [
    {
      heading: {
        zh: '12 点之后是 1 点',
        en: 'After twelve comes one',
      },
      body: {
        zh: [
          '模运算（modular arithmetic）就是钟表算术。现在是 17 点，也可以说下午 5 点，因为 17 除以 12 余 5。我们只关心余数，不关心绕了几圈。',
          '密码学通常挑一个大质数 p 当表盘，盘上有 p 个刻度，从 0 到 p−1。所有加减乘除都在这个圈里进行，结果永远不会溢出表盘；换一个 p，整套参数都得重算。',
        ],
        en: [
          'Modular arithmetic is clock arithmetic. 17:00 is also 5 p.m., because 17 divided by 12 leaves 5. Only the remainder matters, not how many times you went round, and that is why the numbers never grow without limit. A clock is the friendliest example of the idea.',
          'Cryptography usually picks a large prime p as the dial, with p marks numbered 0 to p−1. Every sum and product happens inside that circle, and no result ever leaves it. Change p and every parameter built on it must be recomputed.',
        ],
      },
      formula: {
        zh: '17 \\equiv 5 \\pmod{12}',
        en: '17 \\equiv 5 \\pmod{12}',
      },
      callout: {
        tone: 'note',
        title: { zh: '为什么偏偏用质数', en: 'Why a prime' },
        text: {
          zh: '质数表盘上没有零因子，除法基本都能做，结构最干净。换成合数，很多漂亮的性质会立刻消失。',
          en: 'A prime dial has no zero divisors, so division mostly works and the structure stays clean. With a composite dial, many of the neat properties vanish at once.',
        },
      },
    },
    {
      demoStep: {
        step: 0,
        label: { zh: '跟着演示走一遍平方-乘', en: 'Walk the square-and-multiply steps' },
      },
      heading: {
        zh: '正着算很容易',
        en: 'Forward is cheap',
      },
      body: {
        zh: [
          '表盘上的乘幂看起来很吓人，其实不难。5 的 6 次方，不需要乘 6 次：每乘一次就取一次余数，数字始终不会变大。',
          '平方-乘算法（square-and-multiply）把它做得更漂亮：把指数写成二进制，逐位平方，遇到 1 再乘一次底数。5⁶ 只要 3 次乘法；就算指数是 3¹⁰⁰，也只有 9 次。',
        ],
        en: [
          'Powers on a dial look intimidating but are not. You can compute 3 to the power 100 without 100 multiplications: reduce modulo after every step and the numbers stay small enough to check by hand. The dial keeps the arithmetic from exploding.',
          'Square-and-multiply makes it neater still. Write the exponent in binary; square the running value, and multiply by the base whenever a bit is 1. For 3 to the power 100 that is fewer than ten multiplications instead of a hundred.',
        ],
      },
      formula: {
        zh: 'g^{13} = g^{8} \\cdot g^{4} \\cdot g^{1}',
        en: 'g^{13} = g^{8} \\cdot g^{4} \\cdot g^{1}',
      },
      callout: {
        tone: 'note',
        title: { zh: '代价随位数增长', en: 'Cost grows with digits' },
        text: {
          zh: '正向计算的代价大致随指数的位数增长，而不是随指数本身增长。这就是它能在 2048 位的世界里仍然轻松的原因。',
          en: 'The forward cost grows with the number of bits in the exponent, not with the exponent itself. That is why it stays cheap even at 2048 bits.',
        },
      },
    },
    {
      heading: {
        zh: '反着算，只能一个个试',
        en: 'Backward, you can only guess',
      },
      body: {
        zh: [
          '现在反过来：已知 5 的某次方除以 23 余 8，求那个次数。这叫离散对数（discrete logarithm）。p=23 时只有 22 个可能的答案，从 1 试到 22 就完了。',
          '真实的 p 有几百到几千比特（2048 比特约合 617 位十进制数字）。候选答案的数量比宇宙里的原子还多，逐个试是不可能的。所谓「难」，指的是没有已知的高效算法，而不是没人试过。',
        ],
        en: [
          'Now reverse it: 5 to some power leaves remainder 8 modulo 23 — which power? That is the discrete logarithm. With p = 23 there are only 22 candidates, so you just try them, and the answer a = 6 appears in a second.',
          'Real p has hundreds or thousands of bits. The number of candidates dwarfs the atoms in the universe, so trying them in turn is hopeless. Hard means no efficient algorithm is known, not that nobody looked or that no answer exists.',
        ],
      },
    },
    {
      heading: {
        zh: '小数字只是教具',
        en: 'Toy numbers are teaching aids',
      },
      body: {
        zh: [
          '本站演示里的 23、61、53，都是教学用的小数字，一台笔记本瞬间就能算穿。它们的价值在于让你看清结构，而不在于让你相信强度。',
          '真实系统还要躲开别的坑：p−1 不能分解得太干净，子群的阶不能太小，随机数必须真随机。所以没人自己挑参数，大家都用标准里写好的那些。',
        ],
        en: [
          'The 23, 61 and 53 in our demos are toys. A laptop tears through them instantly, and so would you with a short script. Their value is that you can see the structure of the arithmetic, not that they demonstrate any strength.',
          'Real systems dodge other traps too: p−1 must not factor too smoothly, subgroup orders must be large, randomness must be real. Nobody picks parameters by hand; standards do it for us, after years of public attack. The parameters are part of the security argument.',
        ],
      },
      callout: {
        tone: 'warn',
        title: { zh: '难，不等于安全', en: 'Hard is not the same as safe' },
        text: {
          zh: '「数学上很难」不等于「实现上安全」。参数选错、随机数变弱、时序泄露，任何一个都能让再大的数字失去意义。',
          en: 'Mathematically hard is not the same as safely implemented. Bad parameters, weak randomness or a timing leak can waste numbers of any size.',
        },
      },
    },
  ],
  takeaway: {
    zh: '在模运算里，往前算（乘幂）一步一个脚印，往回算（求指数）只能硬试——非对称加密就建在这个不对称上。',
    en: 'Modular arithmetic is cheap forward (raise to a power) and expensive backward (recover the exponent). Public-key cryptography is built on that asymmetry.',
  },
  misconception: {
    zh: '「难」并不是「无解」。离散对数有唯一答案，只是找到它的代价大到不划算；而这个代价会随着算法和硬件进步而变化。',
    en: 'Hard does not mean unsolvable. A discrete logarithm has exactly one answer; finding it is merely too expensive to be worth it, and that price moves as algorithms and machines improve.',
  },
  demoHint: {
    zh: '换一个表盘质数，跟着二进制位走一遍平方-乘；再点「试试反向」，看看暴力枚举要试多少次。',
    en: 'Pick another prime for the dial and walk the square-and-multiply steps, then try the reverse search to see how many guesses brute force needs.',
  },
};

export default ch02;
