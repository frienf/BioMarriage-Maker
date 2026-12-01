import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { EXPECTED_KUNDLI_REFERENCE_LAYOUT_SNAPSHOTS } from './fixtures/kundli-reference-layout-snapshots.ts';
import {
  KUNDLI_REFERENCE_MEASUREMENTS,
  MEASURED_EQUIVALENCE_GROUPS,
  validateKundliReferenceMeasurements
} from '../scripts/kundli-reference-measurements.ts';
import fs from 'node:fs';
import {
  KUNDLI_LAYOUT_MANIFESTS,
  getKundliLayoutManifest,
  type KundliChartId
} from '../src/templates/kundli/layout-manifest.ts';

const ids = ['d1', 'd9', 'vimshottari-dasha'] as const;
const documentation = {
  d1: ['D1.md', 'image_84ea0f55.jpg', '2EFE7885900EBF0D36DBD89054721A85755CF47D5A6EAA8D990A3418ED45028B', 'inline-degree'],
  d9: ['D9.md', 'image_1fc34701.jpg', '12A3B9977503ACCA4361A647A4E63DAEEDB6D89A637DC5579BB1A0DE234842D7', 'vertical-diamond-house'],
  'vimshottari-dasha': ['VIMSHOTTARI-DASHA.md', 'image_a2252f5f.jpg', '57CE53E3479E0EFB1CC40B6B2ECD54E07D880A073671990173F4698800D251FA', 'horizontal']
} as const;

const nextReferences = Object.fromEntries(
  KUNDLI_REFERENCE_MEASUREMENTS.map(({ chartId, filename, sourceHash }) => [
    chartId, [filename, sourceHash]
  ])
) as Record<string, readonly [string, string]>;

test('pins the next 15 reference bytes and keeps D4 deferred', () => {
  assert.equal(Object.keys(nextReferences).length, 15);
  assert.equal('d4' in nextReferences, false);
  for (const [chart, [filename, hash]] of Object.entries(nextReferences)) {
    const bytes = fs.readFileSync(`reference/Kundli/${filename}`);
    assert.equal(createHash('sha256').update(bytes).digest('hex').toUpperCase(), hash, chart);
    assert.deepEqual(jpegDimensions(bytes), { width: 896, height: 1200 }, chart);
  }
});

test('documents the assigned layouts and evidence status', () => {
  for (const id of ids) {
    const [filename, source, hash, chartSpecific] = documentation[id];
    const text = fs.readFileSync(`docs/kundali/layouts/${filename}`, 'utf8');
    for (const required of [
      source, hash, '896 × 1200', 'normalized', 'cropped chart reference region',
      'exact geometry', 'sign anchors', 'planet label anchors', 'preferred grouping',
      'typography ratios', 'table specification', 'immutable layout properties',
      'theme-dependent properties', 'dynamic data properties', 'known reference defects',
      'visual comparison screenshot/evidence paths', 'status', 'acceptance test results',
      'remaining 15 chart docs are deferred'
    ]) assert.match(text, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'));
    assert.match(text, /^Status: NOT CAPTURED$/m);
    assert.match(text, new RegExp(chartSpecific.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'));
  }
});

test('manifest source hashes match the assigned reference files', () => {
  for (const id of ids) {
    const [, source, hash] = documentation[id];
    const manifest = getKundliLayoutManifest(id);
    assert.equal(manifest.referenceFilename, source);
    const actual = createHash('sha256')
      .update(fs.readFileSync(`reference/Kundli/${source}`))
      .digest('hex')
      .toUpperCase();
    assert.equal(actual, hash);
    assert.equal(manifest.sourceHash, actual);
  }
});

test('registers the three assigned reference layouts', () => {
  assert.deepEqual(Object.keys(KUNDLI_LAYOUT_MANIFESTS).sort(), [
    'd1', 'd9', 'vimshottari-dasha', ...Object.keys(nextReferences)
  ].sort());
});

test('registers all measured batch-2 manifests', () => {
  for (const reference of KUNDLI_REFERENCE_MEASUREMENTS) {
    const { chartId: id, filename, sourceHash: hash, dimensions } = reference;
    const manifest = getKundliLayoutManifest(id);
    assert.equal(manifest.referenceFilename, filename);
    assert.equal(manifest.sourceHash, hash);
    assert.deepEqual(manifest.viewBox, { x: 0, y: 0, width: dimensions.width, height: dimensions.height });
    assert.equal(manifest.aspectRatio, dimensions.width / dimensions.height);
    assert.equal(manifest.houses.length, 12);
    assert.equal(manifest.signAnchors?.length, 12);
    assert.equal(manifest.placementRegions?.length, 12);
    assert.ok(manifest.frameBounds?.measured);
    assert.ok(manifest.lagnaAnchor?.point);
    assert.ok(manifest.tableColumns && manifest.tableColumns.length > 0);
    assert.ok(manifest.typography?.lineHeight);
    assert.ok(manifest.groupingPolicy);
  }
});

test('pins a complete explicit snapshot for every batch-2 chart', () => {
  for (const reference of KUNDLI_REFERENCE_MEASUREMENTS) {
    const id = reference.chartId;
    assert.deepEqual(getKundliLayoutManifest(id), EXPECTED_KUNDLI_REFERENCE_LAYOUT_SNAPSHOTS[id as keyof typeof EXPECTED_KUNDLI_REFERENCE_LAYOUT_SNAPSHOTS], id);
  }
});

test('documents measured equivalence without erasing chart-specific records', () => {
  for (const group of MEASURED_EQUIVALENCE_GROUPS) {
    const [first, ...rest] = group.charts.map((id) => getKundliLayoutManifest(id));
    for (const manifest of rest) {
      for (const field of group.fields) {
        assert.deepEqual(manifest[field], first[field], `${group.id}:${field}`);
      }
      assert.deepEqual(manifest.houses.map(({ points, labelBounds }) => ({ points, labelBounds })),
        first.houses.map(({ points, labelBounds }) => ({ points, labelBounds })), `${group.id}:houses.geometry`);
      assert.deepEqual(manifest.signAnchors?.map(({ house, point, labelBounds }) => ({ house, point, labelBounds })),
        first.signAnchors?.map(({ house, point, labelBounds }) => ({ house, point, labelBounds })), `${group.id}:signAnchors.geometry`);
      assert.deepEqual(manifest.lagnaAnchor?.point, first.lagnaAnchor?.point, `${group.id}:lagnaAnchor.point`);
      assert.deepEqual(manifest.placementRegions?.map(({ house, bounds, arrangements }) => ({ house, bounds, arrangements })),
        first.placementRegions?.map(({ house, bounds, arrangements }) => ({ house, bounds, arrangements })), `${group.id}:placementRegions.geometry`);
    }
    for (const id of group.charts) {
      assert.equal(getKundliLayoutManifest(id).sourceHash, KUNDLI_REFERENCE_MEASUREMENTS.find((reference) => reference.chartId === id)?.sourceHash);
    }
  }
});

test('equivalence groups point to byte-backed probe evidence', async () => {
  const records = await validateKundliReferenceMeasurements();
  for (const group of MEASURED_EQUIVALENCE_GROUPS) {
    assert.equal(group.evidence.method, 'sharp-pixel-probes');
    for (const chartId of group.charts) {
      const record = records.find(({ chartId: id }) => id === chartId);
      assert.ok(record);
      assert.equal(record?.evidence.sourceHash, record?.sourceHash);
      assert.deepEqual(
        record?.evidence.probes.map(({ name }) => name),
        group.evidence.probeSet
      );
      assert.deepEqual(
        record?.evidence.probes.map(({ name, x, y }) => ({ name, x, y })),
        records.find(({ chartId: id }) => id === group.charts[0])?.evidence.probes
          .map(({ name, x, y }) => ({ name, x, y }))
      );
      assert.match(group.rationale, /manual measurements/i);
      assert.match(group.rationale, /actual source byte/i);
      assert.match(group.rationale, /browser\/pdf evidence is unverified/i);
    }
  }
});

test('keeps D4 deferred', () => {
  assert.throws(
    () => getKundliLayoutManifest('d4'),
    /Unknown Kundli layout manifest: d4/
  );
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
  const innerFrame = {
    measured: true, x: 174 / 896, y: 392 / 1200, width: 548 / 896, height: 449 / 1200
  };
  for (const manifest of [d1, d9]) {
    assert.deepEqual(manifest.outerFrameBounds, frame);
    assert.deepEqual(manifest.innerFrameBounds, innerFrame);
    assert.equal(manifest.frameSegments?.length, 8);
    assert.deepEqual(manifest.frameSegments?.slice(0, 4), [
      segment([0, 0], [1, 0]), segment([1, 0], [1, 1]),
      segment([1, 1], [0, 1]), segment([0, 1], [0, 0])
    ].map(([from, to]) => ({ from, to })));
    assert.deepEqual(manifest.frameSegments?.slice(4), [
      innerSegment([174, 392], [722, 392]),
      innerSegment([722, 392], [722, 841]),
      innerSegment([722, 841], [174, 841]),
      innerSegment([174, 841], [174, 392])
    ].map(([from, to]) => ({ from, to })));
    assertClosedJunctions(manifest.frameSegments?.slice(0, 4));
    assertClosedJunctions(manifest.frameSegments?.slice(4));
  }
  assert.equal(d1.sourceHash, '2EFE7885900EBF0D36DBD89054721A85755CF47D5A6EAA8D990A3418ED45028B');
  assert.equal(d9.sourceHash, '12A3B9977503ACCA4361A647A4E63DAEEDB6D89A637DC5579BB1A0DE234842D7');
  assert.notEqual(d1.sourceHash, d9.sourceHash);
  assert.ok(d1.lineSegments && d1.lineSegments.length > 0);
  assert.ok(d9.lineSegments && d9.lineSegments.length > 0);
  const canonicalLines = [
    [[0, 0], [1, 0]], [[1, 0], [1, 1]], [[1, 1], [0, 1]], [[0, 1], [0, 0]],
    [[.5, 0], [.5, .5]], [[1, .5], [.5, .5]], [[.5, 1], [.5, .5]], [[0, .5], [.5, .5]],
    [[0, 0], [.5, .5]], [[1, 0], [.5, .5]], [[1, 1], [.5, .5]], [[0, 1], [.5, .5]],
    [[.5, 0], [.25, .25]], [[.5, 0], [.75, .25]],
    [[.5, 1], [.25, .75]], [[.5, 1], [.75, .75]]
  ];
  for (const manifest of [d1, d9]) {
    assert.deepEqual(manifest.lineSegments, canonicalLines.map(([from, to]) => ({
      from: chartPoint(from as [number, number]), to: chartPoint(to as [number, number])
    })));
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
    assertHouseTopology(manifest.houses);
    const chartSegments = manifest.lineSegments ?? [];
    assertClosedJunctions(chartSegments.slice(0, 4));
    const center = chartPoint([.5, .5]);
    for (const segment of chartSegments.slice(4, 12)) {
      assert.deepEqual(segment.to, center);
    }
    assert.deepEqual(chartSegments.slice(12).map((segment) => segment.from), [
      chartPoint([.5, 0]), chartPoint([.5, 0]),
      chartPoint([.5, 1]), chartPoint([.5, 1])
    ]);
  }
  assert.equal(d1.groupingPolicy, 'inline-degree');
  assert.equal(d9.groupingPolicy, 'vertical-diamond-house');
  assert.notDeepEqual(d1.houses, d9.houses);
  assert.notDeepEqual(d1.signAnchors, d9.signAnchors);
});

function chartPoint([x, y]: [number, number]) {
  return { x: 168 / 896 + x * (560 / 896), y: 386 / 1200 + y * (461 / 1200) };
}

function segment(from: [number, number], to: [number, number]) {
  return [chartPoint(from), chartPoint(to)] as const;
}

function innerSegment(from: [number, number], to: [number, number]) {
  return [{ x: from[0] / 896, y: from[1] / 1200 }, { x: to[0] / 896, y: to[1] / 1200 }] as const;
}

function assertClosedJunctions(segments: readonly { from: object; to: object }[] | undefined) {
  assert.ok(segments && segments.length > 0);
  if (segments) {
    for (let i = 0; i < segments.length; i++) {
      assert.deepEqual(segments[i].to, segments[(i + 1) % segments.length].from);
    }
  }
}

function assertHouseTopology(houses: readonly { points?: readonly { x: number; y: number }[] }[]) {
  const expected = [
    [[.5, 0], [.75, .25], [.5, .5], [.25, .25]],
    [[0, 0], [.5, 0], [.25, .25]], [[0, 0], [.25, .25], [0, .5]],
    [[0, .5], [.25, .25], [.5, .5], [.25, .75]],
    [[0, .5], [.25, .75], [0, 1]], [[0, 1], [.25, .75], [.5, 1]],
    [[.5, 1], [.25, .75], [.5, .5], [.75, .75]],
    [[.5, 1], [.75, .75], [1, 1]], [[1, 1], [.75, .75], [1, .5]],
    [[1, .5], [.75, .75], [.5, .5], [.75, .25]],
    [[1, .5], [.75, .25], [1, 0]], [[1, 0], [.75, .25], [.5, 0]]
  ];
  assert.deepEqual(houses.map((house) => house.points), expected.map((points) =>
    points.map((point) => chartPoint(point as [number, number]))));
  const center = chartPoint([.5, .5]);
  assert.equal(houses.filter((house) => house.points?.some((point) => point.x === center.x && point.y === center.y)).length, 4);
}

function jpegDimensions(bytes: Buffer) {
  let offset = 2;
  while (offset < bytes.length) {
    if (bytes[offset] !== 0xff) { offset++; continue; }
    const marker = bytes[offset + 1];
    offset += 2;
    if (marker === 0xd8 || marker === 0xd9) continue;
    const length = bytes.readUInt16BE(offset);
    if (marker >= 0xc0 && marker <= 0xc3) {
      return { height: bytes.readUInt16BE(offset + 3), width: bytes.readUInt16BE(offset + 5) };
    }
    offset += length;
  }
  throw new Error('JPEG dimensions not found');
}

test('sign anchors have independent measured label boxes', () => {
  for (const id of ['d1', 'd9'] as const) {
    const manifest = getKundliLayoutManifest(id);
    assert.equal(manifest.signAnchors?.length, 12);
    assert.deepEqual(manifest.signAnchors?.map((anchor) => anchor.house), Array.from({ length: 12 }, (_, i) => i + 1));
    assert.equal(new Set(manifest.signAnchors?.map((anchor) => JSON.stringify(anchor.labelBounds))).size, 12);
    for (const anchor of manifest.signAnchors ?? []) {
      const bounds = anchor.labelBounds;
      assert.ok(anchor.point && bounds && bounds.measured);
      if (anchor.point && bounds && bounds.measured) {
        assert.ok(
          anchor.point.x >= bounds.x &&
            anchor.point.x <= bounds.x + bounds.width &&
            anchor.point.y >= bounds.y &&
            anchor.point.y <= bounds.y + bounds.height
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
