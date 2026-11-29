import { readdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

export type ImageDirectoryComparison = { equal: boolean; lines: string[] };

export async function compareImageDirectories(
  baselineDir: string,
  currentDir: string
): Promise<ImageDirectoryComparison> {
  const [baselineFiles, currentFiles] = await Promise.all([readdir(baselineDir), readdir(currentDir)]);
  const baselinePngs = baselineFiles.filter((file) => file.toLowerCase().endsWith('.png')).sort();
  const currentPngs = currentFiles.filter((file) => file.toLowerCase().endsWith('.png')).sort();
  if (!baselinePngs.length && !currentPngs.length) {
    return { equal: false, lines: ['No PNG files found to compare'] };
  }
  const currentSet = new Set(currentPngs);
  const baselineSet = new Set(baselinePngs);
  const lines: string[] = [];

  for (const file of baselinePngs) {
    if (!currentSet.has(file)) {
      lines.push(`MISSING ${file}`);
      continue;
    }

    const baseline = await sharp(path.join(baselineDir, file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const current = await sharp(path.join(currentDir, file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

    if (baseline.info.width !== current.info.width || baseline.info.height !== current.info.height) {
      lines.push(`DIFF ${file} (dimensions differ: ${baseline.info.width}x${baseline.info.height} vs ${current.info.width}x${current.info.height})`);
      continue;
    }

    let differingPixels = 0;
    let maxChannelDelta = 0;
    for (let offset = 0; offset < baseline.data.length; offset += 4) {
      let pixelDiffers = false;
      for (let channel = 0; channel < 4; channel += 1) {
        const delta = Math.abs(baseline.data[offset + channel] - current.data[offset + channel]);
        if (delta > 0) pixelDiffers = true;
        maxChannelDelta = Math.max(maxChannelDelta, delta);
      }
      if (pixelDiffers) differingPixels += 1;
    }

    lines.push(differingPixels
      ? `DIFF ${file} (${differingPixels} px differ, max channel delta ${maxChannelDelta})`
      : `same ${file}`);
  }

  for (const file of currentPngs) {
    if (!baselineSet.has(file)) lines.push(`EXTRA ${file}`);
  }

  return { equal: lines.every((line) => line.startsWith('same ')), lines };
}
