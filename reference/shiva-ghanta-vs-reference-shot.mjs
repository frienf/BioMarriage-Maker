// Capture the shiva-ghanta sample page in print media at exact A4 scale (794x1123).
// APP_ORIGIN default http://localhost:3005. Run from repo root.
import { chromium } from 'playwright';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3005';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
await page.emulateMedia({ media: 'print' });
await page.goto(`${origin}/print/sample/shiva-ghanta?lang=en`, { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30000 });
const box = await page.locator('article').first().boundingBox();
console.log('article box', box);
await page.screenshot({ path: 'reference/shiva-ghanta-rendered.png', clip: { x: box.x, y: box.y, width: 794, height: 1123 } });
await browser.close();
console.log('saved reference/shiva-ghanta-rendered.png');
