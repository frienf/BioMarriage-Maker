import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_BODY_BYTES, normalizeWant, readJsonBody } from '../src/lib/kundli/server/request.ts';

test('calculation request deduplicates want without exceeding supported features', () => {
  const result = normalizeWant({ want: ['d1', 'd1', 'd9'] });
  assert.deepEqual(result?.want, ['d1', 'd9']);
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
