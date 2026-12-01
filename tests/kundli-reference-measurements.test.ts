import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  KUNDLI_REFERENCE_ASSIGNMENTS,
  measureKundliReferences,
  type Bounds
} from '../scripts/kundli-reference-measurements.ts';

const expectedAssignments = {
  chandra: ['image_257616ca.jpg', '4159294B8C1AE04DAA4F10895F4935894F426901AD62F4165199593C4EA456E6'],
  surya: ['image_43bbe702.jpg', 'AEA94A71847027561BB42D59D2DD7F150DF2F26AB7287E7E05BCF3715BEBB882'],
  d40: ['image_60d407f3.jpg', '30ADFAB8812C18253CE20CBE3FBA33420F5AED0BBCCE2E0FBAC6402F9BB255E0'],
  d10: ['image_64a9a851.jpg', 'E3B24F22A5CE42852FBD6C8BFF6D3053BC423DD2EDBD5345ECC2C553DAD53930'],
  d3: ['image_768e0c94.jpg', 'B688D8D44D37035746137D88508D7C0770FBC394FB0C26BF04892DCF9B7C41F0'],
  d24: ['image_9b8bedb5.jpg', '4CF0BFADCCE5142D2272CE93E1A0F6E80571AA669859A3EA39CE927DF2F6E0B3'],
  d16: ['image_aa4569be.jpg', 'E215E6CADFAFB240BCFFE2377F2E6B24AD6596EA756F501BDA67E8713D80403D'],
  d7: ['image_aa4c2eb8.jpg', '6273651086FAD0D6D1F33FF1360781513A784C67CDECDE94ECE34AE319C4B810'],
  d60: ['image_ae45c57e.jpg', '9CDF1D016D8125B628940F6F85703FD3751BB3D8CA9252E377433ECACD510713'],
  d2: ['image_b246e082.jpg', '7B204AAA9C2BB76834214CCC73FED10E759EBB038BA914337440619FC022A73B'],
  d12: ['image_bc56c759.jpg', '4F151661770AF8AF098619D06CB3B43C1EA71148A59159D544D260446F9455C3'],
  d45: ['image_bd13f585.jpg', '40A3957594274CCC9182F8CA9ABEE12A1D09FF5238E8E4E708508DA7761D5ED6'],
  d20: ['image_bdc6b9d0.jpg', '6ACB2FDF2A850753B473227583330F0FC125BF7AC1A94784F7E706C1AAD62588'],
  d27: ['image_c0e37576.jpg', '5F197CCB7741DE501E8F2128CE0068AA7556DAA98F2B51D936739825D81A63D3'],
  d30: ['image_e9be692c.jpg', '105AB4D76AB4517E3DF384913445E5EF09D3FA5D404A78BF4138FDFC909B7DC8']
} as const;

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
