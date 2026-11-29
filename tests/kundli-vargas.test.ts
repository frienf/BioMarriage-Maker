import { test } from 'node:test';
import assert from 'node:assert/strict';
import { divisionalPlacement } from '../src/lib/kundli/engine/ts/vargas.ts';
import { readFileSync } from 'node:fs';

test('maps independent expected signs for every standard varga boundary', () => {
  const cases = [
    ['d2', 0, 15, 3], ['d3', 2, 12, 6], ['d4', 2, 7.5, 5],
    ['d7', 1, 30 / 7, 8], ['d9', 1, 10 / 3, 10], ['d10', 1, 15, 2],
    ['d12', 11, 27.5, 10], ['d16', 1, 7.5, 8], ['d20', 1, 6, 1],
    ['d24', 0, 15, 4], ['d27', 3, 10, 6], ['d40', 1, 15, 2],
    ['d45', 1, 10, 7], ['d60', 11, 15, 5]
  ] as const;
  for (const [kind, sign, degree, expected] of cases) {
    assert.equal(divisionalPlacement(kind, sign, degree).sign, expected, kind);
  }
});

test('uses source-backed D16 and D20 starting offsets', () => {
  assert.equal(divisionalPlacement('d16', 2, 0).sign, 10);
  assert.equal(divisionalPlacement('d20', 1, 0).sign, 9);
  assert.equal(divisionalPlacement('d20', 2, 0).sign, 6);
});

test('uses the standard five-part Trimshamsha mapping for D30', () => {
  const cases = [
    [0, 0, 7], [0, 5, 10], [0, 10, 8], [0, 18, 2], [0, 25, 1],
    [1, 0, 1], [1, 5, 5], [1, 12, 8], [1, 20, 9], [1, 25, 0]
  ] as const;
  for (const [sign, degree, expected] of cases) {
    assert.equal(divisionalPlacement('d30', sign, degree).sign, expected);
  }
});

test('self-check keeps D30 expectations independent from the implementation', () => {
  const source = readFileSync(new URL('../src/lib/kundli/engine/self-check.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /divisionalPlacement/);
});

test('D30 transitions select the next segment at every exact boundary', () => {
  const transitions = [
    [0, 5, 10], [0, 10, 8], [0, 18, 2], [0, 25, 1],
    [1, 5, 5], [1, 12, 8], [1, 20, 9], [1, 25, 0]
  ] as const;
  for (const [sign, degree, expected] of transitions) {
    assert.equal(divisionalPlacement('d30', sign, degree).sign, expected);
  }
});

test('rejects invalid varga input', () => {
  assert.throws(() => divisionalPlacement('d9', -1, 0), /sign/);
  assert.throws(() => divisionalPlacement('d9', 0, 30), /degree/);
});
