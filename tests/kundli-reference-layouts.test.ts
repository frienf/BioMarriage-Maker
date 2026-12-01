import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  KUNDLI_LAYOUT_MANIFESTS,
  getKundliLayoutManifest,
  type KundliChartId
} from '../src/templates/kundli/layout-manifest.ts';

const ids = ['d1', 'd9', 'vimshottari-dasha'] as const;

test('registers the three assigned reference layouts', () => {
  assert.deepEqual(Object.keys(KUNDLI_LAYOUT_MANIFESTS), ids);
  assert.deepEqual(ids.map((id) => getKundliLayoutManifest(id).referenceFilename), [
    'image_84ea0f55.jpg',
    'image_1fc34701.jpg',
    'image_a2252f5f.jpg'
  ]);
});

test('normalizes reference view boxes and preserves aspect ratios', () => {
  for (const id of ids) {
    const manifest = getKundliLayoutManifest(id);
    assert.deepEqual(manifest.viewBox, { x: 0, y: 0, width: 1, height: 1 });
    assert.equal(manifest.aspectRatio, 896 / 1200);
    assert.ok(manifest.frameBounds.width > 0);
    assert.ok(manifest.frameBounds.height > 0);
  }
});

test('D1 and D9 expose twelve house entries', () => {
  for (const id of ['d1', 'd9'] as const) {
    const manifest = getKundliLayoutManifest(id);
    assert.equal(manifest.houses.length, 12);
    assert.deepEqual(manifest.houses.map((house) => house.house), Array.from({ length: 12 }, (_, i) => i + 1));
  }
});

test('Dasha has separate timeline metadata', () => {
  const manifest = getKundliLayoutManifest('vimshottari-dasha');
  assert.ok(manifest.dashaTimeline);
  assert.ok(manifest.dashaTimeline.blocks.length > 0);
  assert.equal(getKundliLayoutManifest('d1').dashaTimeline, undefined);
});

test('rejects an unknown chart id', () => {
  assert.throws(
    () => getKundliLayoutManifest('unknown' as KundliChartId),
    /Unknown Kundli layout manifest: unknown/
  );
});
