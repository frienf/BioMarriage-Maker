import { test } from 'node:test';
import assert from 'node:assert/strict';
import { measureKundliReferences } from '../scripts/kundli-reference-measurements.ts';

test('pins the three assigned Kundli reference measurements', async () => {
  const records = await measureKundliReferences();
  assert.deepEqual(records.map((record) => record.filename), [
    'image_84ea0f55.jpg',
    'image_1fc34701.jpg',
    'image_a2252f5f.jpg'
  ]);

  for (const record of records) {
    assert.deepEqual(record.dimensions, { width: 896, height: 1200 });
    assert.ok(record.chartFrame.w > 0 && record.chartFrame.h > 0);
    assert.ok(record.tableBounds.w > 0 && record.tableBounds.h > 0);
    assert.ok(record.normalized.chartFrame.w > 0 && record.normalized.chartFrame.h > 0);
    assert.ok(record.normalized.tableBounds.w > 0 && record.normalized.tableBounds.h > 0);
  }
});
