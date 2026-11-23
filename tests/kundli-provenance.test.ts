import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chartProofProps } from '../src/app/print/sample/proof-props.ts';
import { hasFixtureData } from '../src/lib/kundli/render-props.ts';

test('fixture data always requires a fixture marker, while customer print stays fixture-free', () => {
  assert.equal(hasFixtureData(chartProofProps('d1')), false);
  assert.equal(hasFixtureData(chartProofProps('d9')), true);
  assert.equal(hasFixtureData(chartProofProps('dasha')), true);
  assert.equal(hasFixtureData({ chartFixture: {} as never, fixture: false }), true);

  const customerPrint = readFileSync(new URL('../src/app/print/[token]/page.tsx', import.meta.url), 'utf8');
  assert.ok(!customerPrint.includes('chartFixture'));
  assert.ok(!customerPrint.includes('dashaFixture'));
  assert.ok(!customerPrint.includes('fixture='));
});
