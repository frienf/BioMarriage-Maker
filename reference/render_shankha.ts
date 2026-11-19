import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const origin = 'http://localhost:3000';
const out = 'reference';
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1 });

for (const lang of ['en', 'hi', 'mr']) {
  for (const photo of [false, true]) {
    const url = `${origin}/print/sample/shankha-mandala?lang=${lang}${photo ? '&photo=1' : ''}`;
    const res = await page.goto(url, { waitUntil: 'networkidle' });
    if (!res?.ok()) throw new Error(`${url} -> ${res?.status()}`);
    await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 20000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    const info = await page.evaluate(() => {
      const article = document.querySelector('article')!;
      const head = document.querySelector('[data-chitra-head]')!.getBoundingClientRect();
      const body = document.querySelector('[data-chitra-body]')!.getBoundingClientRect();
      const photoEl = document.querySelector('[data-chitra-photo]');
      const photo = photoEl ? photoEl.getBoundingClientRect() : null;
      const h1 = document.querySelector('h1')!.getBoundingClientRect();
      const inv = document.querySelector('header p')!.getBoundingClientRect();
      const lines = [...document.querySelectorAll('[data-chitra-body] section')].map((s) => {
        const r = s.getBoundingClientRect();
        return { title: s.querySelector('h2')?.textContent, top: r.top, bottom: r.bottom, left: r.left, right: r.right };
      });
      return {
        scrollHeight: article.scrollHeight,
        clientHeight: article.clientHeight,
        head: { top: head.top, bottom: head.bottom, left: head.left, right: head.right },
        body: { top: body.top, bottom: body.bottom, left: body.left, right: body.right },
        photo: photo ? { top: photo.top, bottom: photo.bottom, left: photo.left, right: photo.right } : null,
        h1: { top: h1.top, bottom: h1.bottom, left: h1.left, right: h1.right, text: document.querySelector('h1')!.textContent },
        inv: { top: inv.top, bottom: inv.bottom, text: document.querySelector('header p')!.textContent },
        lines
      };
    });
    console.log(lang, photo ? 'photo' : 'no-photo', JSON.stringify(info));
    const shot = await page.locator('.print-sheet').first().screenshot();
    await sharp(shot).jpeg({ quality: 92 }).toFile(`${out}/shankha-sample-${lang}${photo ? '-photo' : ''}.jpg`);
  }
}
await browser.close();
