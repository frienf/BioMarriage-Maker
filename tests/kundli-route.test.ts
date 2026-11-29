import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EngineError } from '../src/lib/kundli/engine/contract.ts';
import { MAX_BODY_BYTES, classifyCalculationError, normalizeWant, readJsonBody, requestClientKey } from '../src/lib/kundli/server/request.ts';

test('calculation request deduplicates want without exceeding supported features', () => {
  const result = normalizeWant({ want: ['d1', 'd1', 'd9'] });
  assert.deepEqual(result?.want, ['d1', 'd9']);
});

test('calculation body limit stays at the documented 4 KiB bound', () => {
  assert.equal(MAX_BODY_BYTES, 4 * 1024);
});

test('calculation request rejects a want list larger than supported features', () => {
  const result = normalizeWant({ want: Array.from({ length: 22 }, (_, index) => `feature-${index}`) });
  assert.equal(result, null);
});

test('calculation body reader rejects an oversized body before parsing', async () => {
  await assert.rejects(() => readJsonBody(new Request('http://localhost/api/kundli/calculate', {
    method: 'POST',
    body: 'x'.repeat(MAX_BODY_BYTES + 1)
  })), /body-too-large/);
});

test('calculation requests ignore spoofed client address headers unless a proxy is trusted', () => {
  const request = new Request('http://localhost/api/kundli/calculate', {
    headers: { 'x-forwarded-for': '203.0.113.5, 198.51.100.7' }
  });
  assert.equal(requestClientKey(request), 'unknown');
  assert.equal(requestClientKey(request, true), '203.0.113.5');
});

test('calculation body reader stops when its request signal is aborted', async () => {
  let releasePull: (() => void) | undefined;
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new TextEncoder().encode('{'));
    },
    pull() {
      return new Promise<void>((resolve) => {
        releasePull = resolve;
      });
    },
    cancel() {
      releasePull?.();
    }
  });
  const controller = new AbortController();
  const request = new Request('http://localhost/api/kundli/calculate', {
    method: 'POST',
    body,
    duplex: 'half'
  } as RequestInit);
  const pending = readJsonBody(request, controller.signal);
  controller.abort();

  await assert.rejects(
    Promise.race([
      pending,
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('test-timeout')), 100))
    ]),
    /body-read-timeout/
  );
});

test('calculation failures preserve retryable and payload-size HTTP semantics', () => {
  assert.deepEqual(classifyCalculationError(new Error('body-too-large')), {
    code: 'INPUT_INVALID',
    status: 413,
    message: 'Calculation request is too large.'
  });
  assert.deepEqual(classifyCalculationError(new Error('body-read-timeout')), {
    code: 'ENGINE_TIMEOUT',
    status: 504,
    message: 'The chart calculation took too long.'
  });
  assert.deepEqual(classifyCalculationError(new EngineError(
    'ENGINE_UNAVAILABLE',
    true,
    'correlation',
    'The chart engine is unavailable.'
  )), {
    code: 'ENGINE_UNAVAILABLE',
    status: 503,
    message: 'The chart engine is unavailable.'
  });
});
