import type { QuizQuestion } from './types';

export const quiz: QuizQuestion[] = [
  {
    id: 'q1',
    prompt: {
      zh: '你把公钥贴在自己的网站上，会发生什么？',
      en: 'You publish your public key on your website. What happens?',
    },
    options: [
      {
        id: 'a',
        label: {
          zh: '别人可以据此算出你的私钥',
          en: 'Someone can compute your private key from it.',
        },
      },
      {
        id: 'b',
        label: {
          zh: '你之前发出的签名会全部失效',
          en: 'All signatures you issued earlier become invalid.',
        },
      },
      {
        id: 'c',
        label: {
          zh: '任何拿到它的人都能给你发加密消息，但都解不开',
          en: 'Anyone who has it can send you an encrypted message, but cannot decrypt it.',
        },
      },
      {
        id: 'd',
        label: {
          zh: '你必须立刻更换一整套密钥',
          en: 'You must immediately replace the whole key pair.',
        },
      },
    ],
    answerId: 'c',
    explain: {
      zh: '公钥的设计目的就是公开分发：它只能上锁、验证签名，不能开锁。想从公钥反推私钥，等价于分解大整数或解离散对数。所以贴出去不但没问题，本来就是这么用的。',
      en: 'The public key is designed to be published. It can lock and verify, never unlock. Recovering the private key from it means factoring a large number or solving a discrete logarithm, so publishing it is the intended use, not a leak.',
    },
  },
  {
    id: 'q2',
    prompt: {
      zh: '数字签名与公钥加密，关系最准确的描述是？',
      en: 'Which description of signatures and public-key encryption is most accurate?',
    },
    options: [
      {
        id: 'a',
        label: {
          zh: '两者完全一样，只是叫法不同',
          en: 'They are the same operation under different names.',
        },
      },
      {
        id: 'b',
        label: {
          zh: '都用模幂运算，但签名不隐藏内容，还要配合哈希与填充',
          en: 'Both use modular exponentiation, but a signature hides nothing and needs hashing plus padding.',
        },
      },
      {
        id: 'c',
        label: {
          zh: '签名更安全，所以可以替代加密',
          en: 'Signatures are stronger, so they can replace encryption.',
        },
      },
      {
        id: 'd',
        label: {
          zh: '签名就是把消息加密后群发给所有人',
          en: 'Signing is encrypting the message and sending it to everyone.',
        },
      },
    ],
    answerId: 'b',
    explain: {
      zh: '两者共用同一套模幂运算，所以在教科书例子里看起来很像。但签名不保密：内容仍然公开，只是无法伪造或篡改。实际签名还要先用哈希压缩消息，再加 PSS 之类的填充。',
      en: 'They share the same modular exponentiation, which is why toy examples look alike. But a signature conceals nothing: the text stays readable and merely cannot be forged or altered. Real signatures hash the message first and add padding such as PSS.',
    },
  },
  {
    id: 'q3',
    prompt: {
      zh: '在 Diffie–Hellman 里，窃听者拿到 p、g、A、B 之后，最直接的做法是什么？',
      en: 'In Diffie–Hellman, an eavesdropper has p, g, A and B. What is the most direct next step?',
    },
    options: [
      {
        id: 'a',
        label: {
          zh: '直接从网络上读出共享密钥 s',
          en: 'Read the shared secret s off the network.',
        },
      },
      {
        id: 'b',
        label: {
          zh: '把 A 和 B 相乘就得到 s',
          en: 'Multiply A and B to get s.',
        },
      },
      {
        id: 'c',
        label: {
          zh: '用 g 除以 p 得到密钥',
          en: 'Divide g by p to obtain the key.',
        },
      },
      {
        id: 'd',
        label: {
          zh: '解离散对数，从 A 反推出 a',
          en: 'Solve a discrete logarithm to recover a from A.',
        },
      },
    ],
    answerId: 'd',
    explain: {
      zh: 's 从来没有被传输过，所以没有「读出来」这回事；A 乘 B 与 s 也没有关系。唯一的路是从 A 反推 a，也就是解离散对数。演示里 p=23 太小，试 22 次就能得到 a=6。',
      en: 'The secret s is never transmitted, so there is nothing to read, and A times B has no relation to it. The only route is to recover a from A, which is a discrete logarithm. In the demo p = 23 is so small that 22 tries give a = 6.',
    },
  },
  {
    id: 'q4',
    prompt: {
      zh: '为什么真实的系统不能直接使用教科书 RSA？',
      en: 'Why can a real system not use textbook RSA directly?',
    },
    options: [
      {
        id: 'a',
        label: {
          zh: '因为它是确定性的、而且满足可乘性，需要 OAEP 或 PSS 填充',
          en: 'Because it is deterministic and multiplicable, so OAEP or PSS padding is required.',
        },
      },
      {
        id: 'b',
        label: {
          zh: '因为模数 n 太小',
          en: 'Because the modulus n is too small.',
        },
      },
      {
        id: 'c',
        label: {
          zh: '因为公开指数 e 必须保密',
          en: 'Because the public exponent e must stay secret.',
        },
      },
      {
        id: 'd',
        label: {
          zh: '因为 RSA 只能签名，不能加密',
          en: 'Because RSA can only sign, never encrypt.',
        },
      },
    ],
    answerId: 'a',
    explain: {
      zh: '同样的明文永远得到同样的密文，攻击者可以靠比对猜出内容；而密文相乘又对应明文相乘，可以被拼接利用。OAEP 与 PSS 加入随机性，才让同样的输入每次产出不同。模数大小是另一个问题。',
      en: 'Identical plaintexts always give identical ciphertexts, so guesses can be matched, and multiplying ciphertexts multiplies plaintexts. OAEP and PSS add randomness so the same input never repeats. Modulus size is a separate matter.',
    },
  },
  {
    id: 'q5',
    prompt: {
      zh: '关于量子计算对现有加密的威胁，哪一句最准确？',
      en: 'Which statement about the quantum threat to current encryption is most accurate?',
    },
    options: [
      {
        id: 'a',
        label: {
          zh: '量子计算机能瞬间破解所有加密算法',
          en: 'A quantum computer instantly breaks every cipher.',
        },
      },
      {
        id: 'b',
        label: {
          zh: '只有 RSA 受影响，椭圆曲线是安全的',
          en: 'Only RSA is affected; elliptic curves are safe.',
        },
      },
      {
        id: 'c',
        label: {
          zh: 'Shor 让 RSA、ECC、DH 失效，Grover 让对称强度减半，所以 AES-256 仍然够用',
          en: 'Shor breaks RSA, ECC and DH; Grover halves symmetric strength, so AES-256 still holds.',
        },
      },
      {
        id: 'd',
        label: {
          zh: '后量子标准早在 2015 年就已定稿',
          en: 'Post-quantum standards were finalised back in 2015.',
        },
      },
    ],
    answerId: 'c',
    explain: {
      zh: 'Shor 算法针对大整数分解与离散对数，RSA、ECC、DH 都在射程内；Grover 只提供平方根加速，把对称密钥的有效强度减半。NIST 的三份后量子标准 FIPS 203/204/205 是在 2024 年 8 月定稿的。',
      en: 'Shor targets factoring and discrete logarithms, which puts RSA, ECC and DH in range; Grover offers only a square-root speedup, halving symmetric strength. The NIST standards FIPS 203, 204 and 205 were finalised in August 2024.',
    },
  },
];

export default quiz;
