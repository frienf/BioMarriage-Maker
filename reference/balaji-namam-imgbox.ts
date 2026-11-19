import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
await page.goto('http://localhost:3000/print/sample/balaji-namam?lang=en', { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30000 });
const boxes = await page.evaluate(() => {
  const article = document.querySelector('article')!.getBoundingClientRect();
  const img = document.querySelector('article > img')!.getBoundingClientRect();
  return { article: { w: article.width, h: article.height }, img: { w: img.width, h: img.height, x: img.x, y: img.y } };
});
console.log(JSON.stringify(boxes));
await browser.close();
