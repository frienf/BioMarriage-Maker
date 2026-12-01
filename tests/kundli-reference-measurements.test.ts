import { test } from 'node:test';
import { EXPECTED_KUNDLI_REFERENCE_ASSIGNMENTS } from './fixtures/kundli-reference-assignments.ts';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import { EXPECTED_KUNDLI_REFERENCE_LAYOUT_SNAPSHOTS } from './fixtures/kundli-reference-layout-snapshots.ts';
import {
  KUNDLI_REFERENCE_ASSIGNMENTS,
  measureKundliReferences
} from '../scripts/kundli-reference-measurements.ts';

const expectedAssignments = EXPECTED_KUNDLI_REFERENCE_ASSIGNMENTS;

test('pins the next 15 chart reference assignments and defers D4', () => {
  assert.deepEqual(KUNDLI_REFERENCE_ASSIGNMENTS, Object.fromEntries(
    Object.entries(expectedAssignments).map(([id, [filename, sourceHash]]) => [
      id, { filename, sourceHash, dimensions: { width: 896, height: 1200 } }
    ])
  ));
  assert.equal('d4' in KUNDLI_REFERENCE_ASSIGNMENTS, false);
});

test('measures every batch-2 source with the literal chart geometry', async () => {
  const records = await measureKundliReferences();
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
