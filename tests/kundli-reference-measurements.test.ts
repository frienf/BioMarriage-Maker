import { test } from 'node:test';
import { EXPECTED_KUNDLI_REFERENCE_ASSIGNMENTS } from './fixtures/kundli-reference-assignments.ts';
import assert from 'node:assert/strict';
import {
  KUNDLI_REFERENCE_ASSIGNMENTS,
  measureKundliReferences,
  type Bounds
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

const expectedBounds: Record<string, { chartFrame: Bounds; tableBounds: Bounds }> = {
  'image_84ea0f55.jpg': {
    chartFrame: { x: 168, y: 386, w: 560, h: 461 },
    tableBounds: { x: 106, y: 875, w: 684, h: 164 }
  },
  'image_1fc34701.jpg': {
    chartFrame: { x: 168, y: 386, w: 560, h: 461 },
    tableBounds: { x: 106, y: 875, w: 684, h: 141 }
  },
  'image_a2252f5f.jpg': {
    chartFrame: { x: 106, y: 447, w: 684, h: 181 },
    tableBounds: { x: 106, y: 772, w: 684, h: 246 }
  }
};

test('pins the three assigned Kundli reference measurements', async () => {
  const records = await measureKundliReferences();
  assert.deepEqual(records.slice(0, 3).map((record) => record.filename), [
    'image_84ea0f55.jpg',
    'image_1fc34701.jpg',
    'image_a2252f5f.jpg'
  ]);

  for (const record of records.slice(0, 3)) {
    assert.deepEqual(record.dimensions, { width: 896, height: 1200 });
    const expected = expectedBounds[record.filename];
    assert.deepEqual(record.chartFrame, expected.chartFrame);
    assert.deepEqual(record.tableBounds, expected.tableBounds);
    assert.deepEqual(record.normalized.chartFrame, normalize(expected.chartFrame));
    assert.deepEqual(record.normalized.tableBounds, normalize(expected.tableBounds));
  }
});

test('measures every batch-2 source with the literal chart geometry', async () => {
  const records = await measureKundliReferences();
  const batch = records.slice(3);
  assert.equal(batch.length, 15);
  for (const record of batch) {
    const assignment = Object.values(KUNDLI_REFERENCE_ASSIGNMENTS)
      .find(({ filename }) => filename === record.filename);
    assert.equal(record.sourceHash, assignment?.sourceHash);
    assert.deepEqual(record.dimensions, { width: 896, height: 1200 });
    assert.deepEqual(record.chartFrame, { x: 168, y: 386, w: 560, h: 461 });
    assert.deepEqual(record.tableBounds, { x: 106, y: 875, w: 684, h: 164 });
    assert.match(record.sourceHash, /^[0-9A-F]{64}$/);
  }
});

function normalize(bounds: Bounds): Bounds {
  return {
    x: bounds.x / 896,
    y: bounds.y / 1200,
    w: bounds.w / 896,
    h: bounds.h / 1200
  };
}
