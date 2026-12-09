import type { ChapterCopy } from './types';

const ch00: ChapterCopy = {
  id: 'ch00',
  number: '00',
  kicker: { zh: '开场', en: 'Start here' },
  title: {
    zh: '公开上锁，只有你能开',
    en: 'Anyone can lock it. Only you can open it.',
  },
  lede: {
    zh: '六章，从「一把钥匙为什么难送」走到「量子计算机为什么逼着整个行业搬家」——每一步都可以亲手改数字、看过程。',
    en: 'Six chapters, from why one shared key is so hard to hand over, to why quantum computers are pushing the whole field to move. Every step is yours to poke at with your own numbers.',
  },
  sections: [
    {
      heading: {
        zh: '锁和钥匙，可以拆成两件东西',
        en: 'A lock and a key can be separate objects',
      },
      body: {
        zh: [
          '日常的锁很简单：一把钥匙既能上锁，也能开锁。非对称加密（asymmetric encryption）把这个动作拆成两半——一把钥匙只负责上锁，另一把只负责开锁，两把不能互换。',
          '上锁的那把叫公钥（public key），可以贴在网站上、写进邮件签名，交给谁都行。开锁的那把叫私钥（private key），只留在你自己的设备里，从不外传。',
        ],
        en: [
          'An everyday lock is simple: one key both locks and unlocks. Asymmetric encryption splits that job in two. One key turns the lock, a different key opens it, and neither can do the other job. Splitting the key is the whole idea, and the rest of this site is about why it works.',
          'The locking key is the public key. Put it on a website, paste it into an email signature, hand it to strangers — none of that matters, because it cannot open anything. The opening key is the private key, and it never leaves your device.',
        ],
      },
      callout: {
        tone: 'note',
        title: { zh: '保密的是钥匙，不是方法', en: 'The key is secret. The method is not.' },
        text: {
          zh: '算法本身完全公开，任何人都能读到、实现、攻击。这是密码学的底线：你可能不相信某个公司，但要能自己验算。',
          en: 'The algorithm itself is public: anyone may read it, implement it, attack it. That is the baseline. You should not have to trust a vendor; you should be able to check the maths.',
        },
      },
    },
    {
      heading: {
        zh: '公开了，为什么还安全',
        en: 'Why publishing one half is safe',
      },
      body: {
        zh: [
          '因为两个方向并不对称。用公钥上锁，几步算术就完成了；没有私钥，从锁着的盒子里退回原文，代价会大到不现实。这里的「难」是计算量上的难，不是逻辑上的不可能。',
          '整座大厦就建在这个不对称上：往前推很容易，往回退极难。第 2 章会看到这个不对称长什么样，第 3、4 章会看到它怎么变成两种真实的协议。',
        ],
        en: [
          'Because the two directions are not equally hard. Locking takes a few arithmetic steps. Going from the locked box back to the message without the private key would cost more computing than anyone has, and it stays out of reach as the numbers grow. Hard here means expensive, not logically impossible.',
          'The whole field rests on that asymmetry: pushing forward is cheap, reversing is not. Chapter 2 shows what the asymmetry looks like on a clock face; chapters 3 and 4 show how it turns into two real protocols that protect traffic today.',
        ],
      },
    },
    {
      heading: {
        zh: '六章，一条线',
        en: 'Six chapters, one thread',
      },
      body: {
        zh: [
          '第 1 章讲清问题：对称加密很快，但双方必须先有同一把钥匙。第 2 章补地基：时钟一样的算术，加上「正着算容易、反着算很难」的单向函数（one-way function）。',
          '第 3、4 章是两种解法：Diffie–Hellman 让双方在公开信道上算出同一把密钥，RSA 让一把公开的锁配一把私藏的钥匙。第 5 章把它们装进签名、证书和 TLS，第 6 章说明这些保证在哪里结束。',
        ],
        en: [
          'Chapter 1 sets up the problem: symmetric encryption is fast, but both sides need the same key first, and there is no safe way to hand it over. Chapter 2 lays the foundation — clock arithmetic, and one-way functions that are easy forward and hard backward.',
          'Chapters 3 and 4 are the two classic fixes. Diffie–Hellman lets two strangers agree on a key over a public channel. RSA pairs a public lock with a private key. Chapter 5 wires both into signatures, certificates and TLS. Chapter 6 says where the guarantees stop.',
        ],
      },
    },
  ],
  takeaway: {
    zh: '非对称加密把钥匙拆成公开的一半和私藏的一半；安全来自「反着算很难」，而不是算法保密。',
    en: 'Asymmetric encryption splits the key into a public half and a private half. Safety comes from how hard the reverse direction is, not from keeping the algorithm secret.',
  },
  misconception: {
    zh: '常见误解是「加密就是把算法藏起来」。实际上算法必须公开、经得起反复审阅；真正保密的是私钥，以及生成它用的随机数。',
    en: 'The common misconception: encryption means hiding the algorithm. In fact the algorithm must be public and survive endless review. The private key, and the randomness that generates it, are what stay secret.',
  },
  demoHint: {
    zh: '随便写一句话，用公钥上锁，再换别人的私钥试试——只有配对的那把能打开。',
    en: 'Type anything, lock it with the public key, then try someone else’s private key — only the matching one opens it.',
  },
};

export default ch00;
