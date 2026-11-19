import { chromium } from 'playwright';

const slug = 'jagannath-dark';
const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
const res = await page.goto(`${origin}/print/sample/${slug}?lang=en`, { waitUntil: 'networkidle' });
if (!res?.ok()) { console.error(`${slug}: ${res?.status()}`); process.exit(1); }
await page.waitForSelector('[data-print-ready="true"]', { state: 'attached' });
await page.locator('.print-sheet').first().screenshot({ path: `public/brand/thumbs/${slug}.png` });
console.log(`${slug} -> public/brand/thumbs/${slug}.png`);
await browser.close();
