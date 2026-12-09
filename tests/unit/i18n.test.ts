import { describe, expect, it } from 'vitest';
import { messages } from '../../src/i18n/messages';

describe('UI messages', () => {
  it('has a non-empty zh and en string for every key', () => {
    for (const [key, value] of Object.entries(messages)) {
      expect(value.zh.trim(), `${key}.zh`).not.toBe('');
      expect(value.en.trim(), `${key}.en`).not.toBe('');
    }
  });

  it('keeps zh and en key sets identical by construction', () => {
    for (const value of Object.values(messages)) {
      expect(Object.keys(value).sort()).toEqual(['en', 'zh']);
    }
  });
});
