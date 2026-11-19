import { chromium } from 'playwright';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1 });
await page.goto('http://localhost:3000/print/sample/balaji-namam?lang=en', { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30000 });
// Hide frame art and photo; make the article white so glyphs are unambiguous.
await page.addStyleTag({ content: 'article { background: #ffffff !important; } article > img { visibility: hidden !important; } [data-chitra-photo] { visibility: hidden !important; }' });
const article = await page.$('article');
await article!.screenshot({ path: 'reference/balaji-namam-textonly.png' });
console.log('wrote reference/balaji-namam-textonly.png');
await browser.close();
