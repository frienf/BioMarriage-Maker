import { test } from 'node:test';
import assert from 'node:assert/strict';
import { measureKundliReferences, type Bounds } from '../scripts/kundli-reference-measurements.ts';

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
  assert.deepEqual(records.map((record) => record.filename), [
    'image_84ea0f55.jpg',
    'image_1fc34701.jpg',
    'image_a2252f5f.jpg'
  ]);

  for (const record of records) {
    assert.deepEqual(record.dimensions, { width: 896, height: 1200 });
    const expected = expectedBounds[record.filename];
    assert.deepEqual(record.chartFrame, expected.chartFrame);
    assert.deepEqual(record.tableBounds, expected.tableBounds);
    assert.deepEqual(record.normalized.chartFrame, normalize(expected.chartFrame));
    assert.deepEqual(record.normalized.tableBounds, normalize(expected.tableBounds));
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
