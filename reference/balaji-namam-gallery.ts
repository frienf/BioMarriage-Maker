import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto('http://localhost:3000/', { waitUntil: 'networkidle', timeout: 60000 });
const card = await page.evaluate(() => {
  const links = [...document.querySelectorAll('a[href*="balaji-namam"]')];
  return links.map((a) => {
    const img = a.querySelector('img');
    return { href: a.getAttribute('href'), img: img?.getAttribute('src') ?? null };
  });
});
console.log(JSON.stringify(card, null, 2));
await browser.close();
