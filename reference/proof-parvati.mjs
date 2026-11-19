import path from 'node:path';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const origin = 'http://localhost:3000';
const outDir = path.resolve('proofs');
await mkdir(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage();

const slug = 'parvati';
const lang = 'en';
const url = `${origin}/print/sample/${slug}?lang=${lang}`;
const res = await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
if (!res?.ok()) {
  console.error(`${slug}: print page returned ${res?.status()}`);
  process.exit(1);
}
await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 15000 });
const pdf = await page.pdf({
  path: path.join(outDir, `${slug}.pdf`),
  format: 'A4',
  printBackground: true,
  preferCSSPageSize: true,
  margin: { top: '0', right: '0', bottom: '0', left: '0' }
});

// Check raster count
const imgs = await page.evaluate(() => document.images.length);
const rasters = pdf.toString('latin1').split('/Subtype /Image').length - 1;
console.log(`${slug} -> proofs/${slug}.pdf (${imgs} , ${rasters} raster images in PDF)`);
if (rasters > 2 * imgs) {
  console.error(`WARNING: Possible rasterised ornaments (${rasters} images, ${imgs} )`);
}

await browser.close();
console.log('Parvati proof generated.');
