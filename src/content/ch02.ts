import type { ChapterCopy } from './types';

const ch02: ChapterCopy = {
  id: 'ch02',
  number: '02',
  kicker: { zh: '模运算 · Modular arithmetic', en: 'Modular arithmetic' },
  title: {
    zh: '在表盘上算乘方',
    en: 'Powers on a clock face',
  },
  lede: {
    zh: '公钥密码只用一种运算：在模运算里做乘方。往前算很快，往回求指数很慢。这一章讲这个落差，以及它为什么撑得起整个体系。',
    en: 'Public-key cryptography leans on one operation: raising numbers to powers modulo p. Forward is quick, backward is slow. This chapter is about that gap, and why so much can rest on it.',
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
          '模运算（modular arithmetic）就是钟表算术。17 点也可以说下午 5 点，因为 17 除以 12 余 5。我们只看余数，不管时针绕了几圈。',
          '密码学挑一个大质数 p 当表盘，盘上 p 个刻度，编号 0 到 p−1。加减乘除都在圈里做，结果不会跑出表盘。换个 p，整套参数都要重算。',
        ],
        en: [
          'Modular arithmetic is clock arithmetic. 17:00 is also 5 p.m., because 17 divided by 12 leaves 5. Only the remainder counts; how many times you went round does not. That is why the numbers never run away.',
          'Cryptography picks a large prime p as the dial, with p marks numbered 0 to p−1. Every sum and product stays inside the circle. Change p, and every parameter built on it has to be recomputed.',
        ],
      },
      formula: {
        zh: '17 \\equiv 5 \\pmod{12}',
        en: '17 \\equiv 5 \\pmod{12}',
      },
      callout: {
        tone: 'note',
        title: { zh: '为什么用质数', en: 'Why a prime' },
        text: {
          zh: '质数表盘上没有零因子，除法基本都能做，结构也干净。换成合数，很多性质当场就没了。',
          en: 'A prime dial has no zero divisors, so division mostly works and the structure stays tidy. Switch to a composite and many of those properties disappear.',
        },
      },
    },
    {
      demoStep: {
        step: 0,
        label: { zh: '跟着演示走一遍平方-乘', en: 'Walk the square-and-multiply steps' },
      },
      heading: {
        zh: '往前算很快',
        en: 'Forward is quick',
      },
      body: {
        zh: [
          '算 5 的 6 次方，不用连乘 6 次。每乘一次就取一次余数，中间结果一直很小，纸上也能算完。表盘大到几千位时，能靠的也就这个习惯。',
          '平方-乘算法（square-and-multiply）把指数写成二进制，逐位平方，遇到 1 再乘一次底数。5⁶ 只要 3 次乘法，3¹⁰⁰ 也只要 8 次。',
        ],
        en: [
          'To compute 5 to the 6th, you do not multiply six times in a row. Reduce modulo after each step and the intermediate numbers stay small enough to follow by hand. On a big dial, that is the difference between minutes and centuries.',
          'Square-and-multiply writes the exponent in binary, squares at each bit, and multiplies by the base when the bit is 1. 5^6 takes three multiplications; 3^100 takes eight. The count tracks the number of bits, not the size of the exponent.',
        ],
      },
      formula: {
        zh: 'g^{13} = g^{8} \\cdot g^{4} \\cdot g^{1}',
        en: 'g^{13} = g^{8} \\cdot g^{4} \\cdot g^{1}',
      },
      callout: {
        tone: 'note',
        title: { zh: '代价跟着位数走', en: 'The cost follows the bits' },
        text: {
          zh: '乘法次数大约等于指数的位数。2048 位的指数，也就两千次上下的乘法，任何电脑都做得完。',
          en: 'The number of multiplications is roughly the number of bits. A 2048-bit exponent means a couple of thousand multiplications, which any machine finishes.',
        },
      },
    },
    {
      heading: {
        zh: '往回算只能试',
        en: 'Backward means guessing',
      },
      body: {
        zh: [
          '反过来：5 的某次方除以 23 余 8，问这个次数是多少。这叫离散对数（discrete logarithm）。p=23 时答案只有 22 个候选，从 1 试到 22 就完了。',
          '真实的 p 有 2048 位，写成十进制是 617 位数字。候选多到根本没法数，逐个试这条路就断了。所谓难，是说没有已知的高效算法。',
        ],
        en: [
          'Now reverse it: 5 to some power leaves 8 modulo 23, and you want the power. That is a discrete logarithm. With p = 23 there are 22 candidates, so you try them one by one and land on 6.',
          'A real p is 2048 bits, or 617 decimal digits. The candidate list is beyond counting, so walking it is hopeless. Hard here means no efficient algorithm is known, not that no one has tried.',
        ],
      },
    },
    {
      heading: {
        zh: '演示里的小数字',
        en: 'Small numbers, on purpose',
      },
      body: {
        zh: [
          '演示里的 23、61、53 都是玩具尺寸，一台笔记本一瞬间就能算穿。它们的作用是让结构露出来，看清楚了再去想真实参数有多大。',
          '真实参数还要躲别的坑：p−1 不能分解得太干净，子群的阶不能太小，随机数必须真随机。所以没人自己挑参数，都用标准里写好的那些。',
        ],
        en: [
          'The 23, 61 and 53 in the demos are toy sizes; a laptop cracks them instantly. They are there to make the structure visible, not to show strength. Scale the numbers up and the logic holds while the cost explodes.',
          'Real parameters avoid other traps too: p−1 must not factor too smoothly, subgroup orders must be large, randomness must be real. That is why nobody picks parameters by hand; standards do it, and the parameters are part of the security claim.',
        ],
      },
      callout: {
        tone: 'warn',
        title: { zh: '难不等于安全', en: 'Hard is not safe' },
        text: {
          zh: '数学上难，和实现上安全是两回事。参数选错、随机数变弱、时序泄露，哪一个都能让大数字白费。',
          en: 'Mathematically hard and safely implemented are different claims. A bad parameter, weak randomness or a timing leak can waste numbers of any size.',
        },
      },
    },
  ],
  takeaway: {
    zh: '模运算里，往前算乘方很便宜，往回求指数很贵。非对称加密就架在这个差价上。',
    en: 'Modular powers are cheap forward and expensive backward. Public-key cryptography lives on that price difference.',
  },
  misconception: {
    zh: '「难」不等于「无解」。离散对数的答案唯一，只是找到它的代价太高；这个代价还会随算法和硬件变化。',
    en: 'Hard does not mean unsolvable. A discrete logarithm has one answer; finding it is just too expensive, and that price shifts with new algorithms and machines.',
  },
  demoHint: {
    zh: '换一个表盘质数，跟着二进制位走一遍平方-乘；再往后走一步到「反向：只能逐个试」，数数要试多少次。',
    en: 'Pick another prime, walk the square-and-multiply steps, then take the last step and count the guesses.',
  },
};

export default ch02;
