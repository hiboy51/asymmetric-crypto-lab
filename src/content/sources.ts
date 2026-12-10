import type { SourceRef } from './types';

/**
 * Only sources whose links were checked. NIST FIPS landing pages are the CSRC
 * pages because the older nvlpubs PDF paths stopped resolving; the DOI is kept
 * in the note for citation.
 */
export const sources: SourceRef[] = [
  {
    id: 'dh-1976',
    title: {
      zh: 'Diffie & Hellman, New Directions in Cryptography (1976)',
      en: 'Diffie & Hellman, New Directions in Cryptography (1976)',
    },
    url: 'https://doi.org/10.1109/TIT.1976.1055638',
    note: {
      zh: '第 3 章的源头。密钥交换和公钥密码这两个想法都出自这篇论文，读它能看清「公开信道 + 各自私密」最早是怎么写的。',
      en: 'Where chapter 3 comes from. Both key exchange and the public-key idea appear here, and it shows how public channel plus private choice was first framed.',
    },
  },
  {
    id: 'rsa-1978',
    title: {
      zh: 'Rivest, Shamir & Adleman, A Method for Obtaining Digital Signatures and Public-Key Cryptosystems (1978)',
      en: 'Rivest, Shamir & Adleman, A Method for Obtaining Digital Signatures and Public-Key Cryptosystems (1978)',
    },
    url: 'https://doi.org/10.1145/359340.359342',
    note: {
      zh: 'RSA 的原始论文，加密和签名两种用法一起给出。第 4 章的模数、指数和签名方向都以它为准。',
      en: 'The original RSA paper, with both encryption and signing. Chapter 4 follows its modulus, exponents and signing direction.',
    },
  },
  {
    id: 'rfc-8017',
    title: {
      zh: 'RFC 8017: PKCS #1 v2.2 — RSA Cryptography Standard',
      en: 'RFC 8017: PKCS #1 v2.2 — RSA Cryptography Standard',
    },
    url: 'https://www.rfc-editor.org/rfc/rfc8017.html',
    note: {
      zh: 'OAEP 和 PSS 就在这里定义。想知道「加随机填充」具体怎么做，翻到这两节就够了。',
      en: 'This is where OAEP and PSS are defined. Two sections here cover everything chapter 4 says about randomised padding.',
    },
  },
  {
    id: 'rfc-8446',
    title: {
      zh: 'RFC 8446: The Transport Layer Security (TLS) Protocol Version 1.3',
      en: 'RFC 8446: The Transport Layer Security (TLS) Protocol Version 1.3',
    },
    url: 'https://www.rfc-editor.org/rfc/rfc8446.html',
    note: {
      zh: '第 5 章的依据：1-RTT 握手、以 ECDHE 为基础的密钥交换、以及删掉静态 RSA 密钥交换，都写在这份规范里。',
      en: 'The reference for chapter 5: the 1-RTT handshake, ECDHE-based key exchange, and the removal of static RSA key exchange all live here.',
    },
  },
  {
    id: 'sp-800-57',
    title: {
      zh: 'NIST SP 800-57 Part 1 Rev. 5: Recommendation for Key Management',
      en: 'NIST SP 800-57 Part 1 Rev. 5: Recommendation for Key Management',
    },
    url: 'https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final',
    note: {
      zh: '第 6 章对比表的来源。RSA-2048 约 112 bit、P-256 约 128 bit，都出自这份文件里的强度对照表。',
      en: 'The source for the table in chapter 6: RSA-2048 at about 112 bits and P-256 at about 128 both come from its strength comparison.',
    },
  },
  {
    id: 'fips-203',
    title: {
      zh: 'FIPS 203: Module-Lattice-Based Key-Encapsulation Mechanism (ML-KEM)',
      en: 'FIPS 203: Module-Lattice-Based Key-Encapsulation Mechanism (ML-KEM)',
    },
    url: 'https://csrc.nist.gov/pubs/fips/203/final',
    note: {
      zh: '2024 年 8 月定稿的后量子密钥封装标准（DOI: 10.6028/NIST.FIPS.203），第 6 章提到的 ML-KEM-768 就定义在这里。',
      en: 'The post-quantum key encapsulation standard finalised in August 2024 (DOI: 10.6028/NIST.FIPS.203). The ML-KEM-768 from chapter 6 is defined here.',
    },
  },
  {
    id: 'fips-204',
    title: {
      zh: 'FIPS 204: Module-Lattice-Based Digital Signature Algorithm (ML-DSA)',
      en: 'FIPS 204: Module-Lattice-Based Digital Signature Algorithm (ML-DSA)',
    },
    url: 'https://csrc.nist.gov/pubs/fips/204/final',
    note: {
      zh: '后量子签名的主力标准（DOI: 10.6028/NIST.FIPS.204），用来替代 RSA 签名与 ECDSA 的候选，2024 年 8 月定稿。',
      en: 'The main post-quantum signature standard (DOI: 10.6028/NIST.FIPS.204), the candidate to replace RSA signatures and ECDSA.',
    },
  },
  {
    id: 'fips-205',
    title: {
      zh: 'FIPS 205: Stateless Hash-Based Digital Signature Algorithm (SLH-DSA)',
      en: 'FIPS 205: Stateless Hash-Based Digital Signature Algorithm (SLH-DSA)',
    },
    url: 'https://csrc.nist.gov/pubs/fips/205/final',
    note: {
      zh: '备用的后量子签名标准（DOI: 10.6028/NIST.FIPS.205），安全性只依赖哈希函数。第 6 章说「只靠哈希」指的就是它。',
      en: 'The backup post-quantum signature standard (DOI: 10.6028/NIST.FIPS.205), whose security rests only on hash functions.',
    },
  },
  {
    id: 'shor-1994',
    title: {
      zh: 'Shor, Algorithms for Quantum Computation: Discrete Logarithms and Factoring (1994)',
      en: 'Shor, Algorithms for Quantum Computation: Discrete Logarithms and Factoring (1994)',
    },
    url: 'https://doi.org/10.1109/SFCS.1994.365700',
    note: {
      zh: '第 6 章「RSA、ECC、DH 会一起失效」的出处：多项式时间的量子分解与离散对数算法。',
      en: 'The source for the claim that RSA, ECC and DH fail together: polynomial-time quantum factoring and discrete logarithms.',
    },
  },
];

export default sources;
