import type { ChapterCopy } from './types';

const ch00: ChapterCopy = {
  id: 'ch00',
  number: '00',
  kicker: { zh: '开场', en: 'Start here' },
  title: {
    zh: '锁可以公开，钥匙不能',
    en: 'A lock you can hand out, a key you cannot',
  },
  lede: {
    zh: '先记住一个画面：锁挂在门外，谁都能扣上；钥匙只有一把，揣在你口袋里。接下来六章，我们把这个画面拆成能动手算的东西。',
    en: 'Keep one picture in mind: a padlock hanging in the open that anyone can snap shut, and a single key in your pocket. The next six chapters take that picture apart and put numbers on it.',
  },
  sections: [
    {
      heading: {
        zh: '两把不一样的钥匙',
        en: 'Two keys with different jobs',
      },
      body: {
        zh: [
          '平常的锁，一把钥匙上锁也开锁。非对称加密（asymmetric encryption）把这两件事分开：一把钥匙只能上锁，另一把只能开锁，换过来都不行。',
          '能上锁的那把叫公钥（public key），贴在网上、写在邮件里都行，谁抄走都无所谓。能开锁的那把叫私钥（private key），只留在你自己的设备上。',
        ],
        en: [
          'An ordinary padlock uses one key to lock and unlock. Asymmetric encryption separates the two jobs: one key only locks, the other only unlocks, and neither can do the other job. The point of splitting them is that one half can travel in public.',
          'The locking key is the public key. Put it on a website, paste it into an email; it does not matter who copies it. The unlocking key is the private key, and it stays on your device.',
        ],
      },
      callout: {
        tone: 'note',
        title: { zh: '算法是公开的', en: 'The algorithm is public' },
        text: {
          zh: '密码学不靠保密算法。AES、RSA、TLS 的规范都公开，谁都能读、能实现、能挑毛病。保密的是私钥，以及生成它用的随机数。',
          en: 'Cryptography does not rely on a secret algorithm. The specs for AES, RSA and TLS are public; anyone can read, implement or attack them. What stays secret is the private key and the randomness that produced it.',
        },
      },
    },
    {
      heading: {
        zh: '公开了也不怕',
        en: 'Publishing it is safe',
      },
      body: {
        zh: [
          '先说花费：两个方向差得远。用公钥上锁，几步算术就能完；拿着锁和密文往回推，没有私钥就只能一个一个试，试到天荒地老也不够。',
          '拦住你的是计算量，不是逻辑上的不可能。理论上你可以把每一种可能都试一遍，只是太阳会先熄灭。第 2 章会把这个差距一条条算给你看。',
        ],
        en: [
          'Start with cost: the two directions are wildly different. Locking takes a few arithmetic steps. Working backwards from the locked box without the private key means guessing, and the guessing never ends in any useful time.',
          'The barrier is cost, not impossibility. In principle you could try every possibility; in practice the sun goes out first. Chapter 2 puts numbers on that gap, and chapter 3 shows how to walk around it.',
        ],
      },
    },
    {
      heading: {
        zh: '六章讲什么',
        en: 'What the six chapters cover',
      },
      body: {
        zh: [
          '第 1 章先讲麻烦：对称加密很快，可两个人手里得先有同一把钥匙。第 2 章讲工具：时钟一样的算术，和正着算容易、反着算很难的那种函数长什么样。',
          '第 3 章用 Diffie–Hellman，让双方在公开信道上算出同一个秘密；第 4 章 RSA 用一把公开的锁配一把私藏的钥匙；第 5 章讲签名、证书和 TLS；第 6 章划出这些保证的边界。',
        ],
        en: [
          'Chapter 1 starts with the trouble: symmetric encryption is fast, but both sides need the same key first. Chapter 2 supplies the tool, arithmetic on a clock where one direction is easy and the other is not.',
          'Chapter 3 uses Diffie–Hellman so two strangers derive one secret in public. Chapter 4 builds RSA around a public lock and a private key. Chapter 5 covers signatures, certificates and TLS. Chapter 6 marks where the guarantees stop.',
        ],
      },
    },
  ],
  takeaway: {
    zh: '公钥可以给任何人，私钥只能留给自己。这一对钥匙管用，是因为反着算太贵。',
    en: 'Give the public key to anyone, keep the private key to yourself. The pair works because going backwards is too expensive.',
  },
  misconception: {
    zh: '有人以为加密就是把算法藏起来。公开算法照样安全：攻击者知道全部步骤，仍然算不出私钥。',
    en: 'People often think encryption means hiding the algorithm. A public algorithm stays safe: the attacker knows every step and still cannot get the private key.',
  },
  demoHint: {
    zh: '改一改那句话，用公钥上锁；再拿另一对钥匙的私钥去开，看看会怎样失败。',
    en: 'Edit the message and lock it with the public key. Then try another key pair’s private key and watch it fail.',
  },
};

export default ch00;
