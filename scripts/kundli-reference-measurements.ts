import path from 'node:path';
import sharp from 'sharp';

export type Bounds = { x: number; y: number; w: number; h: number };

export type KundliReferenceMeasurement = {
  filename: string;
  dimensions: { width: number; height: number };
  chartFrame: Bounds;
  tableBounds: Bounds;
  normalized: { chartFrame: Bounds; tableBounds: Bounds };
};

const references = [
  {
    filename: 'image_84ea0f55.jpg',
    chartFrame: { x: 168, y: 386, w: 560, h: 461 },
    tableBounds: { x: 106, y: 875, w: 684, h: 164 }
  },
  {
    filename: 'image_1fc34701.jpg',
    chartFrame: { x: 168, y: 386, w: 560, h: 461 },
    tableBounds: { x: 106, y: 875, w: 684, h: 141 }
  },
  {
    filename: 'image_a2252f5f.jpg',
    chartFrame: { x: 106, y: 447, w: 684, h: 181 },
    tableBounds: { x: 106, y: 772, w: 684, h: 246 }
  }
] as const;

export async function measureKundliReferences(): Promise<KundliReferenceMeasurement[]> {
  return Promise.all(references.map(async ({ filename, chartFrame, tableBounds }) => {
    const dimensions = await sharp(path.resolve('reference/Kundli', filename)).metadata();
    const { width, height } = dimensions;
    if (!isPositiveFinite(width) || !isPositiveFinite(height)) {
      throw new Error(`Invalid dimensions for ${filename}: ${width}x${height}`);
    }
    return {
      filename,
      dimensions: { width, height },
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
