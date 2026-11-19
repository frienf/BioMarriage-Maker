import path from 'node:path';
import { chromium } from 'playwright';

const slug = 'jagannath-dark';
const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const browser = await chromium.launch();
const page = await browser.newPage();
const res = await page.goto(`${origin}/print/sample/${slug}?lang=en`, { waitUntil: 'networkidle', timeout: 30_000 });
if (!res?.ok()) { console.error(`${slug}: print page returned ${res?.status()}`); process.exit(1); }
await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 15_000 });
const pdf = await page.pdf({
  path: path.join(process.cwd(), 'proofs', `${slug}.pdf`),
  format: 'A4',
  printBackground: true,
  preferCSSPageSize: true,
  margin: { top: '0', right: '0', bottom: '0', left: '0' }
});
console.log(`${slug} -> proofs/${slug}.pdf (${pdf.length} bytes)`);
const imgs = await page.evaluate(() => document.images.length);
const rasters = pdf.toString('latin1').split('/Subtype /Image').length - 1;
console.log(`<img>: ${imgs}, raster images in PDF: ${rasters}, rule: rasters <= 2 * imgs`);
if (rasters > 2 * imgs) { console.error('RASTERISED'); process.exit(1); }
console.log('proof check ok');
await browser.close();
