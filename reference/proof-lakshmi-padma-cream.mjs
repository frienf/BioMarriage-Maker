// Single-slug PDF proof: one page + data-URI frame image check.
import { chromium } from 'playwright';
const origin = 'http://localhost:3000';
const browser = await chromium.launch();
const page = await browser.newPage();
const res = await page.goto(`${origin}/print/sample/lakshmi-padma-cream?lang=en`, { waitUntil: 'networkidle' });
console.log('page', res?.status());
await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 15000 });
const imgs = await page.evaluate(() => [...document.images].map((i) => ({ srcLen: (i.src ?? '').length, dataUri: (i.src ?? '').startsWith('data:') })));
console.log('images', JSON.stringify(imgs));
const pdf = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true, margin: { top: '0', right: '0', bottom: '0', left: '0' } });
const text = pdf.toString('latin1');
console.log('pdf bytes', pdf.length, 'pages', (text.match(/\/Type \/Page[^s]/g) ?? []).length, 'image objects', text.split('/Subtype /Image').length - 1);
await import('node:fs').then((fs) => fs.writeFileSync('reference/lakshmi-padma-cream-proof.pdf', pdf));
await browser.close();
