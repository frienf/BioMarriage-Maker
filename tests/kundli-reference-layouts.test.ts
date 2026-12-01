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

test('records canonical source view boxes and aspect ratios', () => {
  for (const id of ids) {
    const manifest = getKundliLayoutManifest(id);
    assert.deepEqual(manifest.viewBox, { x: 0, y: 0, width: 896, height: 1200 });
    assert.equal(manifest.aspectRatio, 896 / 1200);
  }
});

test('D1 and D9 expose twelve house entries', () => {
  for (const id of ['d1', 'd9'] as const) {
    const manifest = getKundliLayoutManifest(id);
    assert.equal(manifest.houses.length, 12);
    assert.equal(new Set(manifest.houses.map((house) => house.id)).size, 12);
    assert.notStrictEqual(
      getKundliLayoutManifest('d1').houses,
      getKundliLayoutManifest('d9').houses
    );
  }
});

test('D1 and D9 use measured, bounded, independent geometry', () => {
  const d1 = getKundliLayoutManifest('d1');
  const d9 = getKundliLayoutManifest('d9');
  const frame = { measured: true, x: 168 / 896, y: 386 / 1200, width: 560 / 896, height: 461 / 1200 };

  assert.deepEqual(d1.frameBounds, frame);
  assert.deepEqual(d9.frameBounds, frame);
  assert.equal(d1.sourceHash, '2EFE7885900EBF0D36DBD89054721A85755CF47D5A6EAA8D990A3418ED45028');
  assert.equal(d9.sourceHash, '12A3B9977503ACCA4361A647A4E63DAEEDB6D89A637DC5579BB1A0DE234842D7');
  assert.notEqual(d1.sourceHash, d9.sourceHash);
  assert.ok(d1.lineSegments && d1.lineSegments.length > 0);
  assert.ok(d9.lineSegments && d9.lineSegments.length > 0);
  for (const manifest of [d1, d9]) {
    for (const segment of manifest.lineSegments ?? []) {
      for (const point of [segment.from, segment.to]) {
        assert.ok(point.x >= frame.x && point.x <= frame.x + frame.width);
        assert.ok(point.y >= frame.y && point.y <= frame.y + frame.height);
      }
    }
    for (const house of manifest.houses) {
      assert.ok(house.points && house.points.length >= 3);
      for (const point of house.points ?? []) {
        assert.ok(point.x >= frame.x && point.x <= frame.x + frame.width);
        assert.ok(point.y >= frame.y && point.y <= frame.y + frame.height);
      }
    }
  }
  assert.equal(d1.groupingPolicy, 'inline-degree');
  assert.equal(d9.groupingPolicy, 'vertical-diamond-house');
  assert.notDeepEqual(d1.houses, d9.houses);
  assert.notDeepEqual(d1.signAnchors, d9.signAnchors);
});

test('sign anchors stay outside their label boxes', () => {
  for (const id of ['d1', 'd9'] as const) {
    const manifest = getKundliLayoutManifest(id);
    for (const anchor of manifest.signAnchors ?? []) {
      const bounds = anchor.labelBounds;
      assert.ok(anchor.point && bounds && bounds.measured);
      if (anchor.point && bounds && bounds.measured) {
        assert.ok(
          anchor.point.x < bounds.x ||
            anchor.point.x > bounds.x + bounds.width ||
            anchor.point.y < bounds.y ||
            anchor.point.y > bounds.y + bounds.height
        );
      }
    }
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

test('rejects inherited registry keys', () => {
  assert.throws(
    () => getKundliLayoutManifest('toString'),
    /Unknown Kundli layout manifest: toString/
  );
});
