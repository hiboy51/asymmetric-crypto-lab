/**
 * Thin WebCrypto demos for the "real crypto" chapter.
 *
 * Only `globalThis.crypto` is used: no Node built-ins, no DOM APIs and no
 * dependencies. Everything else (base64, UTF-8) is implemented locally so the
 * module runs unchanged in browsers and in Node's test environment.
 */

export interface RsaOaepDemo {
  ciphertextB64: string;
  plaintext: string;
  modulusBits: number;
  ms: number;
}

export interface EcdhDemo {
  alicePubB64: string;
  bobPubB64: string;
  sharedB64: string;
  ms: number;
}

const BASE64_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function bytesToBase64(bytes: Uint8Array): string {
  let output = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i];
    const b1 = i + 1 < bytes.length ? bytes[i + 1] : undefined;
    const b2 = i + 2 < bytes.length ? bytes[i + 2] : undefined;

    output += BASE64_ALPHABET[b0 >> 2];
    output += BASE64_ALPHABET[((b0 & 0x03) << 4) | ((b1 ?? 0) >> 4)];
    output += b1 === undefined ? '=' : BASE64_ALPHABET[((b1 & 0x0f) << 2) | ((b2 ?? 0) >> 6)];
    output += b2 === undefined ? '=' : BASE64_ALPHABET[b2 & 0x3f];
  }
  return output;
}

function getSubtle(): SubtleCrypto {
  const insecure = (globalThis as { isSecureContext?: boolean }).isSecureContext === false;
  const cryptoApi = globalThis.crypto;
  if (insecure || cryptoApi === undefined || cryptoApi.subtle === undefined) {
    throw new Error('WebCrypto unavailable');
  }
  return cryptoApi.subtle;
}

function elapsedSince(startedAt: number): number {
  return Math.round((performance.now() - startedAt) * 100) / 100;
}

/** Generate a 2048-bit RSA-OAEP key pair, encrypt `text`, then decrypt it. */
export async function demoRsaOaep(text: string): Promise<RsaOaepDemo> {
  const subtle = getSubtle();
  const startedAt = performance.now();

  const keyPair = (await subtle.generateKey(
    {
      name: 'RSA-OAEP',
      modulusLength: 2048,
      publicExponent: new Uint8Array([0x01, 0x00, 0x01]),
      hash: 'SHA-256',
    },
    true,
    ['encrypt', 'decrypt'],
  )) as CryptoKeyPair;

  const encoded = new TextEncoder().encode(text);
  const ciphertext = await subtle.encrypt({ name: 'RSA-OAEP' }, keyPair.publicKey, encoded);
  const decrypted = await subtle.decrypt({ name: 'RSA-OAEP' }, keyPair.privateKey, ciphertext);

  const algorithm = keyPair.publicKey.algorithm as RsaHashedKeyAlgorithm;
  return {
    ciphertextB64: bytesToBase64(new Uint8Array(ciphertext)),
    plaintext: new TextDecoder().decode(decrypted),
    modulusBits: algorithm.modulusLength,
    ms: elapsedSince(startedAt),
  };
}

/** Generate two P-256 ECDH key pairs and derive the shared secret on both sides. */
export async function demoEcdh(): Promise<EcdhDemo> {
  const subtle = getSubtle();
  const startedAt = performance.now();

  const params: EcKeyGenParams = { name: 'ECDH', namedCurve: 'P-256' };
  const alice = (await subtle.generateKey(params, true, ['deriveBits'])) as CryptoKeyPair;
  const bob = (await subtle.generateKey(params, true, ['deriveBits'])) as CryptoKeyPair;

  const alicePub = new Uint8Array(await subtle.exportKey('raw', alice.publicKey));
  const bobPub = new Uint8Array(await subtle.exportKey('raw', bob.publicKey));

  const aliceSecret = new Uint8Array(
    await subtle.deriveBits({ name: 'ECDH', public: bob.publicKey }, alice.privateKey, 256),
  );
  const bobSecret = new Uint8Array(
    await subtle.deriveBits({ name: 'ECDH', public: alice.publicKey }, bob.privateKey, 256),
  );

  if (aliceSecret.length !== bobSecret.length) throw new Error('ECDH shared secret mismatch');
  for (let i = 0; i < aliceSecret.length; i += 1) {
    if (aliceSecret[i] !== bobSecret[i]) throw new Error('ECDH shared secret mismatch');
  }

  return {
    alicePubB64: bytesToBase64(alicePub),
    bobPubB64: bytesToBase64(bobPub),
    sharedB64: bytesToBase64(aliceSecret),
    ms: elapsedSince(startedAt),
  };
}
