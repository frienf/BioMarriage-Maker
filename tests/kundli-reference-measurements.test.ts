import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import sharp from 'sharp';
import { EXPECTED_KUNDLI_REFERENCE_LAYOUT_SNAPSHOTS } from './fixtures/kundli-reference-layout-snapshots.ts';
import {
  KUNDLI_REFERENCE_ASSIGNMENTS,
  validateKundliReferenceMeasurements
} from '../scripts/kundli-reference-measurements.ts';
import { probesForSource } from '../scripts/kundli-reference-pixel-probes.ts';

test('pins the next 15 chart reference assignments and defers D4', () => {
  assert.equal(Object.keys(KUNDLI_REFERENCE_ASSIGNMENTS).length, 15);
  assert.equal('d4' in KUNDLI_REFERENCE_ASSIGNMENTS, false);
});

test('validates every batch-2 source without claiming automatic geometry measurement', async () => {
  const records = await validateKundliReferenceMeasurements();
  const batch = records;
  assert.equal(batch.length, 15);
  for (const record of batch) {
    const snapshot = EXPECTED_KUNDLI_REFERENCE_LAYOUT_SNAPSHOTS[record.chartId as keyof typeof EXPECTED_KUNDLI_REFERENCE_LAYOUT_SNAPSHOTS];
    const bytes = await fs.readFile(`reference/Kundli/${record.filename}`);
    const actualDimensions = jpegDimensions(bytes);
    assert.equal(record.filename, snapshot.referenceFilename);
    assert.equal(record.sourceHash, snapshot.sourceHash);
    assert.equal(record.sourceHash, createHash('sha256').update(bytes).digest('hex').toUpperCase());
    assert.deepEqual(record.dimensions, { width: actualDimensions.width, height: actualDimensions.height });
    assert.deepEqual(record.dimensions, { width: snapshot.viewBox.width, height: snapshot.viewBox.height });
    assert.deepEqual(record.chartFrame, { x: 168, y: 386, w: 560, h: 461 });
    assert.deepEqual(record.tableBounds, { x: 106, y: 875, w: 684, h: 164 });
    assert.deepEqual(record.normalized.chartFrame, snapshot.frameBounds);
    assert.deepEqual(record.normalized.tableBounds, snapshot.tableBounds);
    assert.deepEqual(record.viewBox, snapshot.viewBox);
    assert.equal(record.aspectRatio, snapshot.aspectRatio);
    assert.deepEqual(record.outerFrameBounds, snapshot.outerFrameBounds);
    assert.deepEqual(record.innerFrameBounds, snapshot.innerFrameBounds);
    assert.deepEqual(record.frameSegments, snapshot.frameSegments);
    assert.deepEqual(record.houses, snapshot.houses);
    assert.deepEqual(record.lineSegments, snapshot.lineSegments);
    assert.deepEqual(record.signAnchors, snapshot.signAnchors);
    assert.deepEqual(record.lagnaAnchor, snapshot.lagnaAnchor);
    assert.deepEqual(record.placementRegions, snapshot.placementRegions);
    assert.deepEqual(record.typography, snapshot.typography);
    assert.deepEqual(record.tableColumns, snapshot.tableColumns);
    assert.equal(record.groupingPolicy, snapshot.groupingPolicy);
    assert.match(record.sourceHash, /^[0-9A-F]{64}$/);
    assert.equal(record.evidence.sourceHash, record.sourceHash);
    assert.deepEqual(record.evidence.dimensions, record.dimensions);
    assert.equal(record.evidence.method, 'sharp-pixel-probes');
    assert.deepEqual(record.evidence.geometryCoordinates, {
      chartFrame: record.chartFrame,
      tableBounds: record.tableBounds
    });
    const recorded = probesForSource(record.filename);
    assert.deepEqual(record.evidence.probes, recorded);
    assert.deepEqual(
      recorded.slice(0, 4).map(({ x, y }) => ({ x, y })),
      [
        { x: record.chartFrame.x, y: record.chartFrame.y },
        { x: record.chartFrame.x + record.chartFrame.w - 1, y: record.chartFrame.y },
        { x: record.chartFrame.x, y: record.chartFrame.y + record.chartFrame.h - 1 },
        { x: record.chartFrame.x + record.chartFrame.w - 1, y: record.chartFrame.y + record.chartFrame.h - 1 }
      ]
    );
    assert.deepEqual(
      recorded.slice(15, 19).map(({ x, y }) => ({ x, y })),
      [
        { x: record.tableBounds.x, y: record.tableBounds.y },
        { x: record.tableBounds.x + record.tableBounds.w - 1, y: record.tableBounds.y },
        { x: record.tableBounds.x, y: record.tableBounds.y + record.tableBounds.h - 1 },
        { x: record.tableBounds.x + record.tableBounds.w - 1, y: record.tableBounds.y + record.tableBounds.h - 1 }
      ]
    );
    const { data, info } = await sharp(bytes).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    for (const probe of recorded) {
      const offset = (probe.y * info.width + probe.x) * info.channels;
      assert.deepEqual(
        [data[offset], data[offset + 1], data[offset + 2], data[offset + 3]],
        probe.rgba,
        `${record.chartId}:${probe.name} @ ${probe.x},${probe.y}`
      );
    }
    assert.deepEqual(recorded.map(({ name }) => name), [
      'chart-frame-top-left', 'chart-frame-top-right', 'chart-frame-bottom-left',
      'chart-frame-bottom-right', 'house-vertex-top', 'house-vertex-right',
      'house-vertex-bottom', 'house-vertex-left', 'house-diagonal-upper-left',
      'house-diagonal-lower-right', 'sign-anchor-north', 'sign-anchor-east',
      'sign-anchor-south', 'sign-anchor-west', 'lagna-anchor',
      'table-boundary-top-left', 'table-boundary-top-right',
      'table-boundary-bottom-left', 'table-boundary-bottom-right',
      'table-column-1', 'table-column-2', 'table-column-3', 'table-column-4',
      'label-region', 'background-region'
    ]);
  }
});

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
