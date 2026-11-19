/**
 * Focused proof for balaji-namam only: render the sample print page with its
 * data-URI frame and write a single A4 PDF. Temporary diagnostic.
 */
import { chromium } from 'playwright';
import path from 'node:path';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const browser = await chromium.launch();
const page = await browser.newPage();

for (const lang of ['en', 'hi', 'mr']) {
  const url = `${origin}/print/sample/balaji-namam?lang=${lang}`;
  const res = await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  if (!res?.ok()) throw new Error(`${lang}: print page returned ${res?.status()}`);
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30000 });
  const frameSrc = await page.evaluate(() => {
    const img = document.querySelector('article > img') as HTMLImageElement | null;
    return img ? img.src.slice(0, 40) : 'none';
  });
  const pdf = await page.pdf({
    path: path.join('reference', `balaji-namam-${lang}.pdf`),
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
    margin: { top: '0', right: '0', bottom: '0', left: '0' }
  });
  const pages = pdf.toString('latin1').split('/Type /Page').length - 1;
  const imgs = await page.evaluate(() => document.images.length);
  const rasters = pdf.toString('latin1').split('/Subtype /Image').length - 1;
  console.log(`${lang}: frame src starts "${frameSrc}", images=${imgs}, raster objects=${rasters}, page objects=${pages}`);
}
await browser.close();
