// Sample pages (fit-route data, no photo) for en/hi/mr.
import { chromium } from 'playwright';
import sharp from 'sharp';
const origin = 'http://localhost:3000';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
for (const lang of ['en', 'hi', 'mr']) {
  const res = await page.goto(`${origin}/print/sample/lakshmi-padma-cream?lang=${lang}`, { waitUntil: 'networkidle' });
  if (!res?.ok()) throw new Error(`sample ${lang} -> ${res?.status()}`);
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 20000 });
  const sh = await page.evaluate(() => document.querySelector('article')?.scrollHeight ?? -1);
  console.log('sample', lang, 'scrollHeight', sh);
  const png = await page.locator('.print-sheet').first().screenshot();
  await sharp(png).jpeg({ quality: 90 }).toFile(`reference/lakshmi-padma-cream-sample-${lang}.jpg`);
}
await browser.close();
