import { test } from 'node:test';
import assert from 'node:assert/strict';
import { divisionalPlacement } from '../src/lib/kundli/engine/ts/vargas.ts';

test('maps independent expected signs for every standard varga boundary', () => {
  const cases = [
    ['d2', 0, 15, 3], ['d3', 2, 12, 6], ['d4', 2, 7.5, 5],
    ['d7', 1, 30 / 7, 8], ['d9', 1, 10 / 3, 10], ['d10', 1, 15, 2],
    ['d12', 11, 27.5, 10], ['d16', 1, 7.5, 8], ['d20', 1, 6, 0],
    ['d24', 0, 15, 4], ['d27', 3, 10, 6], ['d40', 1, 15, 2],
    ['d45', 1, 10, 7], ['d60', 11, 15, 5]
  ] as const;
  for (const [kind, sign, degree, expected] of cases) {
    assert.equal(divisionalPlacement(kind, sign, degree).sign, expected, kind);
  }
});

test('uses the standard five-part Trimshamsha mapping for D30', () => {
  assert.equal(divisionalPlacement('d30', 0, 0).sign, 7);
  assert.equal(divisionalPlacement('d30', 0, 5).sign, 10);
  assert.equal(divisionalPlacement('d30', 1, 0).sign, 1);
});

test('rejects invalid varga input', () => {
  assert.throws(() => divisionalPlacement('d9', -1, 0), /sign/);
  assert.throws(() => divisionalPlacement('d9', 0, 30), /degree/);
});
