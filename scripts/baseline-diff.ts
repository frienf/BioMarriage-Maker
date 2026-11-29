import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { captureBaseline } from './baseline-capture.ts';
import { compareImageDirectories } from './baseline-image-diff.ts';

export async function runBaselineDiff() {
  const proofsDir = path.resolve('proofs');
  const baselineDir = path.join(proofsDir, 'baseline');
  await mkdir(proofsDir, { recursive: true });
  const currentDir = await mkdtemp(path.join(proofsDir, 'current-'));
  let preserveCurrent = false;

  try {
    await captureBaseline(currentDir);
    const comparison = await compareImageDirectories(baselineDir, currentDir);
    for (const line of comparison.lines) console.log(line);
    if (!comparison.equal) {
      preserveCurrent = true;
      process.exitCode = 1;
    } else {
      console.log(`Baseline matches (${comparison.lines.length} images).`);
    }
  } catch (error) {
    preserveCurrent = true;
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  } finally {
    if (preserveCurrent) {
      console.error(`Current captures retained for inspection at ${currentDir}`);
    } else {
      await rm(currentDir, { recursive: true, force: true });
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runBaselineDiff();
}
