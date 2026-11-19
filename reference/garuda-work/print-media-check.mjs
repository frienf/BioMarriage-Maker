import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto('http://localhost:3000/print/sample/garuda?lang=en', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 120000 });
await page.emulateMedia({ media: 'print' });
const info = await page.evaluate(() => {
  const els = [...document.querySelectorAll('*')].filter((el) => {
    const cs = getComputedStyle(el);
    return cs.position === 'fixed' && cs.display !== 'none' && cs.visibility !== 'hidden' && el.getBoundingClientRect().width > 10;
  });
  return els.map((el) => ({ tag: el.tagName, cls: String(el.className).slice(0, 60), text: (el.textContent ?? '').trim().slice(0, 10), x: Math.round(el.getBoundingClientRect().x), y: Math.round(el.getBoundingClientRect().y) }));
});
console.log('fixed visible elements in print media:', JSON.stringify(info, null, 2));
await browser.close();
