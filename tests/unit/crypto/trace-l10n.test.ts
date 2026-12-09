import { describe, expect, it } from 'vitest';
import { dhTrace } from '../../../src/lib/crypto/dh';
import { rsaTrace, signTrace } from '../../../src/lib/crypto/rsa';
import { TRACE_STATE_KEYS } from '../../../src/lib/crypto/state';
import type { TraceStep } from '../../../src/lib/types';

const traces: Array<{ name: string; steps: TraceStep[]; expected: number }> = [
  { name: 'dhTrace', steps: dhTrace(23n, 5n, 6n, 15n), expected: 9 },
  { name: 'rsaTrace', steps: rsaTrace(61n, 53n, 17n, 65n), expected: 11 },
  { name: 'signTrace', steps: signTrace(65n, 2753n, 3233n, 17n), expected: 5 },
];

describe('trace copy', () => {
  it('has the documented number of steps', () => {
    for (const trace of traces) {
      expect(trace.steps.length, trace.name).toBe(trace.expected);
    }
  });

  it('has non-empty Chinese and English labels on every step', () => {
    for (const trace of traces) {
      for (const step of trace.steps) {
        expect(step.label.zh.trim(), `${trace.name}/${step.id} label.zh`).not.toBe('');
        expect(step.label.en.trim(), `${trace.name}/${step.id} label.en`).not.toBe('');
      }
    }
  });

  it('has non-empty Chinese and English details on every step', () => {
    for (const trace of traces) {
      for (const step of trace.steps) {
        expect(step.detail, `${trace.name}/${step.id} detail`).toBeDefined();
        expect(step.detail?.zh.trim(), `${trace.name}/${step.id} detail.zh`).not.toBe('');
        expect(step.detail?.en.trim(), `${trace.name}/${step.id} detail.en`).not.toBe('');
      }
    }
  });

  it('exposes all canonical state keys on every step', () => {
    for (const trace of traces) {
      for (const step of trace.steps) {
        for (const key of TRACE_STATE_KEYS) {
          expect(step.state, `${trace.name}/${step.id} key ${key}`).toHaveProperty(key);
        }
      }
    }
  });

  it('stores every state value as a decimal string or an em dash', () => {
    for (const trace of traces) {
      for (const step of trace.steps) {
        for (const [key, value] of Object.entries(step.state)) {
          expect(value, `${trace.name}/${step.id} key ${key}`).toMatch(/^(?:-?\d+|—)$/);
        }
      }
    }
  });

  it('uses unique step ids inside each trace', () => {
    for (const trace of traces) {
      const ids = trace.steps.map((step) => step.id);
      expect(new Set(ids).size, trace.name).toBe(ids.length);
    }
  });
});
