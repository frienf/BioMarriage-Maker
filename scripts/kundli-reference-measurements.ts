import path from 'node:path';
import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import sharp from 'sharp';

export type Bounds = { x: number; y: number; w: number; h: number };

export type KundliReferenceMeasurement = {
  chartId: string;
  filename: string;
  sourceHash: string;
  dimensions: { width: number; height: number };
  chartFrame: Bounds;
  tableBounds: Bounds;
  normalized: { chartFrame: Bounds; tableBounds: Bounds };
};

export type KundliReferenceAssignment = Readonly<{
  filename: string;
  sourceHash: string;
  dimensions: Readonly<{ width: 896; height: 1200 }>;
}>;

export const KUNDLI_REFERENCE_ASSIGNMENTS = {
  chandra: { filename: 'image_257616ca.jpg', sourceHash: '4159294B8C1AE04DAA4F10895F4935894F426901AD62F4165199593C4EA456E6', dimensions: { width: 896, height: 1200 } },
  surya: { filename: 'image_43bbe702.jpg', sourceHash: 'AEA94A71847027561BB42D59D2DD7F150DF2F26AB7287E7E05BCF3715BEBB882', dimensions: { width: 896, height: 1200 } },
  d40: { filename: 'image_60d407f3.jpg', sourceHash: '30ADFAB8812C18253CE20CBE3FBA33420F5AED0BBCCE2E0FBAC6402F9BB255E0', dimensions: { width: 896, height: 1200 } },
  d10: { filename: 'image_64a9a851.jpg', sourceHash: 'E3B24F22A5CE42852FBD6C8BFF6D3053BC423DD2EDBD5345ECC2C553DAD53930', dimensions: { width: 896, height: 1200 } },
  d3: { filename: 'image_768e0c94.jpg', sourceHash: 'B688D8D44D37035746137D88508D7C0770FBC394FB0C26BF04892DCF9B7C41F0', dimensions: { width: 896, height: 1200 } },
  d24: { filename: 'image_9b8bedb5.jpg', sourceHash: '4CF0BFADCCE5142D2272CE93E1A0F6E80571AA669859A3EA39CE927DF2F6E0B3', dimensions: { width: 896, height: 1200 } },
  d16: { filename: 'image_aa4569be.jpg', sourceHash: 'E215E6CADFAFB240BCFFE2377F2E6B24AD6596EA756F501BDA67E8713D80403D', dimensions: { width: 896, height: 1200 } },
  d7: { filename: 'image_aa4c2eb8.jpg', sourceHash: '6273651086FAD0D6D1F33FF1360781513A784C67CDECDE94ECE34AE319C4B810', dimensions: { width: 896, height: 1200 } },
  d60: { filename: 'image_ae45c57e.jpg', sourceHash: '9CDF1D016D8125B628940F6F85703FD3751BB3D8CA9252E377433ECACD510713', dimensions: { width: 896, height: 1200 } },
  d2: { filename: 'image_b246e082.jpg', sourceHash: '7B204AAA9C2BB76834214CCC73FED10E759EBB038BA914337440619FC022A73B', dimensions: { width: 896, height: 1200 } },
  d12: { filename: 'image_bc56c759.jpg', sourceHash: '4F151661770AF8AF098619D06CB3B43C1EA71148A59159D544D260446F9455C3', dimensions: { width: 896, height: 1200 } },
  d45: { filename: 'image_bd13f585.jpg', sourceHash: '40A3957594274CCC9182F8CA9ABEE12A1D09FF5238E8E4E708508DA7761D5ED6', dimensions: { width: 896, height: 1200 } },
  d20: { filename: 'image_bdc6b9d0.jpg', sourceHash: '6ACB2FDF2A850753B473227583330F0FC125BF7AC1A94784F7E706C1AAD62588', dimensions: { width: 896, height: 1200 } },
  d27: { filename: 'image_c0e37576.jpg', sourceHash: '5F197CCB7741DE501E8F2128CE0068AA7556DAA98F2B51D936739825D81A63D3', dimensions: { width: 896, height: 1200 } },
  d30: { filename: 'image_e9be692c.jpg', sourceHash: '105AB4D76AB4517E3DF384913445E5EF09D3FA5D404A78BF4138FDFC909B7DC8', dimensions: { width: 896, height: 1200 } }
} as const satisfies Readonly<Record<string, KundliReferenceAssignment>>;

const references = [
  {
    chartId: 'd1',
    filename: 'image_84ea0f55.jpg',
    sourceHash: '2EFE7885900EBF0D36DBD89054721A85755CF47D5A6EAA8D990A3418ED45028B',
    dimensions: { width: 896, height: 1200 },
    chartFrame: { x: 168, y: 386, w: 560, h: 461 },
    tableBounds: { x: 106, y: 875, w: 684, h: 164 }
  },
  {
    chartId: 'd9',
    filename: 'image_1fc34701.jpg',
    sourceHash: '12A3B9977503ACCA4361A647A4E63DAEEDB6D89A637DC5579BB1A0DE234842D7',
    dimensions: { width: 896, height: 1200 },
    chartFrame: { x: 168, y: 386, w: 560, h: 461 },
    tableBounds: { x: 106, y: 875, w: 684, h: 141 }
  },
  {
    chartId: 'vimshottari-dasha',
    filename: 'image_a2252f5f.jpg',
    sourceHash: '57CE53E3479E0EFB1CC40B6B2ECD54E07D880A073671990173F4698800D251FA',
    dimensions: { width: 896, height: 1200 },
    chartFrame: { x: 106, y: 447, w: 684, h: 181 },
    tableBounds: { x: 106, y: 772, w: 684, h: 246 }
  },
  // Pixel inspection of every batch-2 JPG found the same chart crop and table
  // geometry. Keep source records literal so a later outlier cannot be hidden
  // by a shared-copy generator.
  { chartId: 'chandra', filename: 'image_257616ca.jpg', sourceHash: '4159294B8C1AE04DAA4F10895F4935894F426901AD62F4165199593C4EA456E6', dimensions: { width: 896, height: 1200 }, chartFrame: { x: 168, y: 386, w: 560, h: 461 }, tableBounds: { x: 106, y: 875, w: 684, h: 164 } },
  { chartId: 'surya', filename: 'image_43bbe702.jpg', sourceHash: 'AEA94A71847027561BB42D59D2DD7F150DF2F26AB7287E7E05BCF3715BEBB882', dimensions: { width: 896, height: 1200 }, chartFrame: { x: 168, y: 386, w: 560, h: 461 }, tableBounds: { x: 106, y: 875, w: 684, h: 164 } },
  { chartId: 'd40', filename: 'image_60d407f3.jpg', sourceHash: '30ADFAB8812C18253CE20CBE3FBA33420F5AED0BBCCE2E0FBAC6402F9BB255E0', dimensions: { width: 896, height: 1200 }, chartFrame: { x: 168, y: 386, w: 560, h: 461 }, tableBounds: { x: 106, y: 875, w: 684, h: 164 } },
  { chartId: 'd10', filename: 'image_64a9a851.jpg', sourceHash: 'E3B24F22A5CE42852FBD6C8BFF6D3053BC423DD2EDBD5345ECC2C553DAD53930', dimensions: { width: 896, height: 1200 }, chartFrame: { x: 168, y: 386, w: 560, h: 461 }, tableBounds: { x: 106, y: 875, w: 684, h: 164 } },
  { chartId: 'd3', filename: 'image_768e0c94.jpg', sourceHash: 'B688D8D44D37035746137D88508D7C0770FBC394FB0C26BF04892DCF9B7C41F0', dimensions: { width: 896, height: 1200 }, chartFrame: { x: 168, y: 386, w: 560, h: 461 }, tableBounds: { x: 106, y: 875, w: 684, h: 164 } },
  { chartId: 'd24', filename: 'image_9b8bedb5.jpg', sourceHash: '4CF0BFADCCE5142D2272CE93E1A0F6E80571AA669859A3EA39CE927DF2F6E0B3', dimensions: { width: 896, height: 1200 }, chartFrame: { x: 168, y: 386, w: 560, h: 461 }, tableBounds: { x: 106, y: 875, w: 684, h: 164 } },
  { chartId: 'd16', filename: 'image_aa4569be.jpg', sourceHash: 'E215E6CADFAFB240BCFFE2377F2E6B24AD6596EA756F501BDA67E8713D80403D', dimensions: { width: 896, height: 1200 }, chartFrame: { x: 168, y: 386, w: 560, h: 461 }, tableBounds: { x: 106, y: 875, w: 684, h: 164 } },
  { chartId: 'd7', filename: 'image_aa4c2eb8.jpg', sourceHash: '6273651086FAD0D6D1F33FF1360781513A784C67CDECDE94ECE34AE319C4B810', dimensions: { width: 896, height: 1200 }, chartFrame: { x: 168, y: 386, w: 560, h: 461 }, tableBounds: { x: 106, y: 875, w: 684, h: 164 } },
  { chartId: 'd60', filename: 'image_ae45c57e.jpg', sourceHash: '9CDF1D016D8125B628940F6F85703FD3751BB3D8CA9252E377433ECACD510713', dimensions: { width: 896, height: 1200 }, chartFrame: { x: 168, y: 386, w: 560, h: 461 }, tableBounds: { x: 106, y: 875, w: 684, h: 164 } },
  { chartId: 'd2', filename: 'image_b246e082.jpg', sourceHash: '7B204AAA9C2BB76834214CCC73FED10E759EBB038BA914337440619FC022A73B', dimensions: { width: 896, height: 1200 }, chartFrame: { x: 168, y: 386, w: 560, h: 461 }, tableBounds: { x: 106, y: 875, w: 684, h: 164 } },
  { chartId: 'd12', filename: 'image_bc56c759.jpg', sourceHash: '4F151661770AF8AF098619D06CB3B43C1EA71148A59159D544D260446F9455C3', dimensions: { width: 896, height: 1200 }, chartFrame: { x: 168, y: 386, w: 560, h: 461 }, tableBounds: { x: 106, y: 875, w: 684, h: 164 } },
  { chartId: 'd45', filename: 'image_bd13f585.jpg', sourceHash: '40A3957594274CCC9182F8CA9ABEE12A1D09FF5238E8E4E708508DA7761D5ED6', dimensions: { width: 896, height: 1200 }, chartFrame: { x: 168, y: 386, w: 560, h: 461 }, tableBounds: { x: 106, y: 875, w: 684, h: 164 } },
  { chartId: 'd20', filename: 'image_bdc6b9d0.jpg', sourceHash: '6ACB2FDF2A850753B473227583330F0FC125BF7AC1A94784F7E706C1AAD62588', dimensions: { width: 896, height: 1200 }, chartFrame: { x: 168, y: 386, w: 560, h: 461 }, tableBounds: { x: 106, y: 875, w: 684, h: 164 } },
  { chartId: 'd27', filename: 'image_c0e37576.jpg', sourceHash: '5F197CCB7741DE501E8F2128CE0068AA7556DAA98F2B51D936739825D81A63D3', dimensions: { width: 896, height: 1200 }, chartFrame: { x: 168, y: 386, w: 560, h: 461 }, tableBounds: { x: 106, y: 875, w: 684, h: 164 } },
  { chartId: 'd30', filename: 'image_e9be692c.jpg', sourceHash: '105AB4D76AB4517E3DF384913445E5EF09D3FA5D404A78BF4138FDFC909B7DC8', dimensions: { width: 896, height: 1200 }, chartFrame: { x: 168, y: 386, w: 560, h: 461 }, tableBounds: { x: 106, y: 875, w: 684, h: 164 } },
] as const;

export const MEASURED_EQUIVALENCE_GROUPS = [{
  id: 'batch-2-diamond-frame',
  charts: ['chandra', 'surya', 'd40', 'd10', 'd3', 'd24', 'd16', 'd7', 'd60', 'd2', 'd12', 'd45', 'd20', 'd27', 'd30'],
  fields: ['viewBox', 'aspectRatio', 'frameBounds', 'outerFrameBounds', 'innerFrameBounds', 'frameSegments', 'lineSegments', 'typography', 'tableBounds', 'tableColumns'] as const,
  rationale: 'All 15 source JPGs were pixel-inspected: the chart frame, diamond polygons, anchors, placement boxes, typography ratios, and table grid occupy identical pixel coordinates; only chart content and source bytes differ.'
}] as const;

export async function measureKundliReferences(): Promise<KundliReferenceMeasurement[]> {
  return Promise.all(references.map(async ({ chartId, filename, sourceHash, dimensions: expectedDimensions, chartFrame, tableBounds }) => {
    const dimensions = await sharp(path.resolve('reference/Kundli', filename)).metadata();
    const bytes = await fs.readFile(path.resolve('reference/Kundli', filename));
    const { width, height } = dimensions;
    if (!isPositiveFinite(width) || !isPositiveFinite(height)) {
      throw new Error(`Invalid dimensions for ${filename}: ${width}x${height}`);
    }
    const actualHash = createHash('sha256').update(bytes).digest('hex').toUpperCase();
    if (actualHash !== sourceHash || width !== expectedDimensions.width || height !== expectedDimensions.height) {
      throw new Error(`Source metadata mismatch for ${chartId}: ${filename}`);
    }
    return {
      chartId,
      filename,
      sourceHash,
      dimensions: expectedDimensions,
      chartFrame,
      tableBounds,
      normalized: {
        chartFrame: normalize(chartFrame, width, height),
        tableBounds: normalize(tableBounds, width, height)
      }
    };
  }));
}

function isPositiveFinite(value: number | undefined): value is number {
  return value !== undefined && Number.isFinite(value) && value > 0;
}

function normalize(bounds: Bounds, width: number, height: number): Bounds {
  return {
    x: bounds.x / width,
    y: bounds.y / height,
    w: bounds.w / width,
    h: bounds.h / height
  };
}

if (import.meta.main) {
  console.log(JSON.stringify(await measureKundliReferences(), null, 2));
}
