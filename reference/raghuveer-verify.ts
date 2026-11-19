/**
 * Raghuveer verification matrix (Phase 5/6).
 *
 * Renders the new chitra frame at 794 x 1123 through the dev server and checks
 * what `npm run fit` cannot see: max load, long name, photo aspect ratios,
 * no-photo, and the live text bounds against the measured art.
 *   APP_ORIGIN=http://localhost:3001 node --experimental-strip-types reference/raghuveer-verify.ts
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import { maxData } from './max-data.ts';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const A4_H = 1123;
const outDir = path.resolve('scratch/raghuveer/shots');
await mkdir(outDir, { recursive: true });

// Measured on the prepared frame (CSS px on the 794 x 1123 sheet).
const TEXT = { top: 296, right: 75, bottom: 186, left: 72 };
const SLOT = { x: 567, y: 136, w: 121.5, h: 167.5 };
const BOX = { left: TEXT.left, right: 794 - TEXT.right, top: TEXT.top, bottom: A4_H - TEXT.bottom };
const FLOAT_LEFT = SLOT.x - 62; // slot - (moulding 46 + 16)
const BODY_TOP = SLOT.y + SLOT.h + 62; // 365.5

const SVG = (w: number, h: number, body: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`)}`;
const PHOTOS = {
  portrait: SVG(400, 600, '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B6E8F"/><stop offset="1" stop-color="#C9784A"/></linearGradient></defs><rect width="400" height="600" fill="url(#g)"/><circle cx="200" cy="280" r="80" fill="#F4E9D8"/>'),
  square: SVG(600, 600, '<defs><radialGradient id="g" cx="0.5" cy="0.4" r="0.8"><stop offset="0" stop-color="#C9784A"/><stop offset="1" stop-color="#3B6E8F"/></radialGradient></defs><rect width="600" height="600" fill="url(#g)"/><circle cx="300" cy="280" r="110" fill="#F4E9D8"/>'),
  landscape: SVG(600, 400, '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3B6E8F"/><stop offset="1" stop-color="#C9784A"/></linearGradient></defs><rect width="600" height="400" fill="url(#g)"/><circle cx="300" cy="200" r="90" fill="#F4E9D8"/>')
};

const longName = {
  en: 'Ananya Prakash Kulkarni-Agarwal-Singhania Deshmukh-Patil-Rao-Kulkarni',
  hi: 'अनन्या प्रकाश कुलकर्णी-अग्रवाल-सिंघानिया देशमुख-पाटील-राव-कुलकर्णी',
  mr: 'अनन्या प्रकाश कुलकर्णी-अग्रवाल-सिंघानिया देशमुख-पाटील-राव-कुलकर्णी'
};

const urlFor = (loc: string, data: unknown) =>
  `${origin}/print/debug-max/raghuveer?lang=${loc}&data=${encodeURIComponent(JSON.stringify(data))}`;

const results: string[] = [];
const report = (name: string, ok: boolean, detail = '') => {
  results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);
};

const browser = await chromium.launch();

async function render(loc: string, data: unknown, fileName?: string) {
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
  const res = await page.goto(urlFor(loc, data), { waitUntil: 'networkidle', timeout: 120000 });
  if (!res?.ok()) throw new Error(`debug-max returned ${res?.status()}`);
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 60000 });
  const info = await page.evaluate(() => {
    const article = document.querySelector('article')!;
    const box = (el: Element | null) => (el ? el.getBoundingClientRect() : null);
    const plain = (r: DOMRect | null) => (r ? { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height } : null);
    const head = box(document.querySelector('[data-chitra-head]'));
    const body = box(document.querySelector('[data-chitra-body]'));
    const slot = box(document.querySelector('[data-chitra-photo]'));
    const h1 = box(document.querySelector('h1'));
    // The h1 block is full width; its text can be narrower. Measure the text.
    const h1Text = (() => {
      const el = document.querySelector('h1');
      if (!el || !el.firstChild) return null;
      const r = document.createRange();
      r.selectNodeContents(el);
      return r.getBoundingClientRect();
    })();
    const inv = document.querySelector('[data-chitra-head] p')?.textContent ?? '';
    // Every live text rectangle inside the flow (frame and photo are <img>/<div data-chitra-photo>).
    const textEls = [...article.querySelectorAll('h1, h2, h3, p, dt, dd, li, span[data-chitra-value]')];
    const rects = textEls.map((el) => el.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0);
    const ext = {
      left: Math.min(...rects.map((r) => r.left)),
      right: Math.max(...rects.map((r) => r.right)),
      top: Math.min(...rects.map((r) => r.top)),
      bottom: Math.max(...rects.map((r) => r.bottom))
    };
    return {
      scrollHeight: article.scrollHeight,
      text: article.textContent ?? '',
      inv,
      head: plain(head),
      body: plain(body),
      slot: plain(slot),
      h1: plain(h1),
      h1Text: plain(h1Text),
      ext
    };
  });
  if (fileName) await page.screenshot({ path: path.join(outDir, fileName), fullPage: true });
  await page.close();
  return info;
}

const near = (a: number, b: number, tol = 0.6) => Math.abs(a - b) <= tol;

// 1. Maximum load, three locales.
for (const loc of ['en', 'hi', 'mr'] as const) {
  const data = { ...maxData(loc), templateSlug: 'raghuveer' };
  const info = await render(loc, data, `max-${loc}.png`);
  report(`max load ${loc} scrollHeight == 1123`, info.scrollHeight === A4_H, `scrollHeight ${info.scrollHeight}`);
  report(`max load ${loc} invocation is Ram`, info.inv.includes('राम'), JSON.stringify(info.inv));
  report(
    `max load ${loc} live text inside the measured box`,
    info.ext.left >= BOX.left - 0.5 && info.ext.right <= BOX.right + 0.5 && info.ext.bottom <= BOX.bottom + 0.5,
    `l ${info.ext.left.toFixed(1)} r ${info.ext.right.toFixed(1)} t ${info.ext.top.toFixed(1)} b ${info.ext.bottom.toFixed(1)} vs box ${JSON.stringify(BOX)}`
  );
  report(
    `max load ${loc} body starts below the oval moulding (${BODY_TOP})`,
    (info.body?.t ?? 0) >= BODY_TOP - 0.6,
    `body top ${info.body?.t.toFixed(1)}`
  );
  report(
    `max load ${loc} header clears the photo field`,
    (info.h1Text?.r ?? 999) <= FLOAT_LEFT + 0.6,
    `h1 text right ${info.h1Text?.r.toFixed(1)} vs float ${FLOAT_LEFT}`
  );
  if (loc === 'mr') report('max load mr Devanagari digits', /[०-९]/.test(info.text), '');
  if (loc === 'en') report('max load en latin clock', info.text.includes('6:40 am'), '');
}

// 2. Maximum load with a 60+ character name.
for (const loc of ['en', 'hi', 'mr'] as const) {
  const data = { ...maxData(loc), templateSlug: 'raghuveer', fullName: longName[loc] };
  const info = await render(loc, data, `long-${loc}.png`);
  report(`long name ${loc} scrollHeight == 1123`, info.scrollHeight === A4_H, `scrollHeight ${info.scrollHeight}`);
  report(
    `long name ${loc} stays clear of the oval`,
    (info.h1Text?.r ?? 999) <= FLOAT_LEFT + 0.6 && (info.h1Text?.t ?? 0) >= TEXT.top - 0.5,
    `h1 text right ${info.h1Text?.r.toFixed(1)}, w ${info.h1Text?.w.toFixed(1)}, top ${info.h1Text?.t.toFixed(1)}`
  );
}

// 3. Photo aspect ratios at the maximum load.
for (const [label, photo] of Object.entries(PHOTOS)) {
  const data = { ...maxData('en'), templateSlug: 'raghuveer', photo: { src: photo, position: '50% 50%' } };
  const info = await render('en', data, `photo-${label}.png`);
  report(`photo ${label} scrollHeight == 1123`, info.scrollHeight === A4_H, `scrollHeight ${info.scrollHeight}`);
  report(
    `photo ${label} fills the drawn oval opening`,
    Boolean(info.slot && near(info.slot.l, SLOT.x) && near(info.slot.t, SLOT.y) && near(info.slot.w, SLOT.w) && near(info.slot.h, SLOT.h)),
    JSON.stringify(info.slot)
  );
}

// 4. Sample page (photo-less).
{
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
  const res = await page.goto(`${origin}/print/sample/raghuveer?lang=hi`, { waitUntil: 'networkidle', timeout: 120000 });
  report('sample page responds', Boolean(res?.ok()), `status ${res?.status()}`);
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 60000 });
  const info = await page.evaluate(() => ({
    photoPresent: Boolean(document.querySelector('[data-chitra-photo]')),
    scrollHeight: document.querySelector('article')!.scrollHeight
  }));
  report('sample hi has no photo (clean opening)', !info.photoPresent);
  report('sample hi scrollHeight == 1123', info.scrollHeight === A4_H, `scrollHeight ${info.scrollHeight}`);
  await page.close();
}

// 5. No-photo max load.
{
  const data = { ...maxData('hi'), templateSlug: 'raghuveer' } as Record<string, unknown>;
  delete data.photo;
  const info = await render('hi', data, 'max-hi-nophoto.png');
  report('max hi no-photo scrollHeight == 1123', info.scrollHeight === A4_H, `scrollHeight ${info.scrollHeight}`);
  report('no-photo header clears the emblem (top >= 296)', (info.head?.t ?? 0) >= TEXT.top - 0.5, `head top ${info.head?.t.toFixed(1)}`);
}

await browser.close();
await writeFile(path.join(outDir, 'matrix.txt'), results.join('\n') + '\n');
console.log(results.join('\n'));
const failed = results.filter((r) => r.startsWith('FAIL')).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);
