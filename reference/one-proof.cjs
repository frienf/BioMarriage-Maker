/**
 * Prints one template to a PDF using the exact logic of scripts/proof-sheet.ts,
 * so a template can be proofed while a pre-existing failure elsewhere in the
 * catalogue (t2-green-lotus 404s /Design Template/...) blocks the full run.
 *
 *   node reference/one-proof.cjs annapurna
 */
const path = require('node:path');
const { chromium } = require('playwright');

const ORIGIN = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const slug = process.argv[2];
if (!slug) { console.error('usage: node reference/one-proof.cjs <slug>'); process.exit(1); }

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  try {
    const url = `${ORIGIN}/print/sample/${slug}?lang=en`;
    const res = await page.goto(url, { waitUntil: 'networkidle', timeout: 60_000 });
    if (!res?.ok()) throw new Error(`print page returned ${res?.status()}`);
    await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30_000 });
    const pdfPath = path.resolve('proofs', `${slug}.pdf`);
    const pdf = await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: '0', right: '0', bottom: '0', left: '0' }
    });
    console.log(`${slug} -> proofs/${slug}.pdf`);

    // Same rasterised-ornament gate proof-sheet.ts applies to chitra layouts.
    const imgs = await page.evaluate(() => document.images.length);
    const rasters = pdf.toString('latin1').split('/Subtype /Image').length - 1;
    console.log(`images: ${rasters} raster XObjects, ${imgs} <img> (limit ${2 * imgs}) -> ${rasters > 2 * imgs ? 'FAIL rasterised ornament' : 'ok'}`);
    console.log('raster check', rasters > 2 * imgs ? 'FAIL' : 'PASS');
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(e); process.exitCode = 1; });
