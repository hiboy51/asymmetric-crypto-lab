import { afterEach, describe, expect, it, vi } from 'vitest';
import { demoEcdh, demoRsaOaep } from '../../../src/lib/crypto/webcrypto';

const BASE64 = /^[A-Za-z0-9+/]*={0,2}$/;

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('demoRsaOaep', () => {
  it('round-trips text and reports a 2048-bit modulus', async () => {
    const demo = await demoRsaOaep('hello');
    expect(demo.plaintext).toBe('hello');
    expect(demo.modulusBits).toBe(2048);
    expect(demo.ms).toBeGreaterThanOrEqual(0);
    expect(demo.ciphertextB64).toMatch(BASE64);
  }, 30_000);

  it('produces a full 256-byte ciphertext (344 base64 chars)', async () => {
    const demo = await demoRsaOaep('x');
    expect(demo.ciphertextB64).toHaveLength(344);
    expect(demo.ciphertextB64.endsWith('=')).toBe(true);
    expect(Buffer.from(demo.ciphertextB64, 'base64')).toHaveLength(256);
    expect(demo.plaintext).toBe('x');
  }, 30_000);

  it('round-trips multi-byte UTF-8 text', async () => {
    const demo = await demoRsaOaep('你好，RSA');
    expect(demo.plaintext).toBe('你好，RSA');
  }, 30_000);
});

describe('demoEcdh', () => {
  it('derives a 32-byte shared secret and 65-byte public keys', async () => {
    const demo = await demoEcdh();
    expect(demo.sharedB64).toMatch(BASE64);
    expect(demo.alicePubB64).toMatch(BASE64);
    expect(demo.bobPubB64).toMatch(BASE64);
    expect(Buffer.from(demo.sharedB64, 'base64')).toHaveLength(32);

    const alicePub = Buffer.from(demo.alicePubB64, 'base64');
    const bobPub = Buffer.from(demo.bobPubB64, 'base64');
    expect(alicePub).toHaveLength(65);
    expect(bobPub).toHaveLength(65);
    expect(alicePub[0]).toBe(0x04);
    expect(bobPub[0]).toBe(0x04);
    expect(demo.ms).toBeGreaterThanOrEqual(0);
  }, 30_000);

  it('generates a fresh key pair on every call', async () => {
    const first = await demoEcdh();
    const second = await demoEcdh();
    expect(first.alicePubB64).not.toBe(second.alicePubB64);
    expect(first.bobPubB64).not.toBe(second.bobPubB64);
  }, 30_000);
});

describe('WebCrypto availability', () => {
  it('throws the documented error when crypto.subtle is missing', async () => {
    vi.stubGlobal('crypto', {});
    await expect(demoRsaOaep('hello')).rejects.toThrow('WebCrypto unavailable');
  });

  it('throws the documented error outside a secure context', async () => {
    vi.stubGlobal('isSecureContext', false);
    await expect(demoEcdh()).rejects.toThrow('WebCrypto unavailable');
  });
});
