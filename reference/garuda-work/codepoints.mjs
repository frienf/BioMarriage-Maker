import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto('http://localhost:3000/print/sample/garuda?lang=mr', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 120000 });
const out = await page.evaluate(() => {
  const text = document.body.innerText;
  const i = text.indexOf('मार्च');
  return { snippet: JSON.stringify(text.slice(i - 30, i + 30)) };
});
console.log(out.snippet);
// also list codepoints of the dob digits row
const dob = await page.evaluate(() => {
  for (const el of document.querySelectorAll('[data-chitra-value]')) {
    if (el.textContent.includes('मार्च')) return el.textContent;
  }
  return null;
});
console.log('dob cell:', dob);
console.log('codepoints:', [...dob].map((c) => c.codePointAt(0).toString(16)).join(' '));
await browser.close();
