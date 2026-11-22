import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHART_FIXTURES, DASHA_FIXTURE } from '../src/lib/kundli/charts/fixtures.ts';
import { chartProofProps } from '../src/app/print/sample/proof-props.ts';

test('chart proof props forward fixture data and the selected frame', () => {
  const frameSrc = 'data:image/svg+xml,test-frame';
  const props = chartProofProps('d2', frameSrc);

  assert.strictEqual(props.chartFixture, CHART_FIXTURES.d2.chart);
  assert.equal(props.fixtureLabel, 'Development fixture');
  assert.equal(props.frameSrc, frameSrc);
});

test('dasha proof props forward the dasha fixture and the selected frame', () => {
  const frameSrc = 'data:image/svg+xml,test-frame';
  const props = chartProofProps('dasha', frameSrc);

  assert.strictEqual(props.dashaFixture, DASHA_FIXTURE.dasha);
  assert.equal(props.fixtureLabel, 'Development fixture');
  assert.equal(props.frameSrc, frameSrc);
});
