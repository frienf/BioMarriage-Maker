// Kamadeva proof PDF — identical to npm run proofs (printBackground, preferCSSPageSize, no margins)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
  const origin = 'http://localhost:3000';
  const browser = await chromium.launch();
  const page = await browser.newPage();

  const pdfPath = 'proofs/kamadeva.pdf';
  const res = await page.goto(`${origin}/print/sample/kamadeva?lang=en`, { waitUntil: 'networkidle', timeout: 30000 });
  console.log('status:', res?.status());
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 15000 });
  await page.evaluate(() => { document.querySelectorAll('nextjs-portal, [data-nextjs-dev-badge]').forEach(e => e.remove()); });
  const pdf = await page.pdf({ path: pdfPath, format: 'A4', printBackground: true, preferCSSPageSize: true, margin: { top: '0', right: '0', bottom: '0', left: '0' } });
  console.log('kamadeva ->', pdfPath, '/', pdf.length, 'bytes');

  // raster check (same rule as proof-sheet.ts)
  const imgs = await page.evaluate(() => document.images.length);
  const rasters = pdf.toString('latin1').split('/Subtype /Image').length - 1;
  console.log(`raster rule: ${rasters} images, ${imgs} <img>, 2*imgs=${2 * imgs}, ok=${rasters <= 2 * imgs}`);

  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
