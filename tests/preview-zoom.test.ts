import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { clampZoom, zoomScroll } from '../src/lib/preview-zoom.ts';

test('preview zoom stays between 100% and 300%', () => {
  assert.equal(clampZoom(0.4), 1);
  assert.equal(clampZoom(1.5), 1.5);
  assert.equal(clampZoom(4), 3);
});

test('zoom preserves the point under the gesture and resets at 100%', () => {
  assert.equal(zoomScroll(40, 100, 1, 2), 180);
  assert.equal(zoomScroll(180, 100, 2, 1), 0);
});
