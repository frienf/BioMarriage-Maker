/**
 * Durga Simha verification matrix (Phase 5).
 *
 * Renders the new chitra frame at 794 x 1123 through the dev server and
 * checks the things npm run fit cannot see. Run with the dev server on :3000:
 *   node --experimental-strip-types reference/durga-simha-verify.ts
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import { maxData } from './max-data.ts';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const A4_H = 1123;
const outDir = path.resolve('reference/durga-simha-shots');
await mkdir(outDir, { recursive: true });

const TEST_PHOTO_LANDSCAPE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3B6E8F"/><stop offset="1" stop-color="#C9784A"/></linearGradient></defs><rect width="600" height="400" fill="url(#g)"/><circle cx="300" cy="200" r="90" fill="#F4E9D8"/></svg>'
)}`;
const TEST_PHOTO_PORTRAIT = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B6E8F"/><stop offset="1" stop-color="#C9784A"/></linearGradient></defs><rect width="400" height="600" fill="url(#g)"/><circle cx="200" cy="280" r="80" fill="#F4E9D8"/></svg>'
)}`;
const TEST_PHOTO_SQUARE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><defs><radialGradient id="g" cx="0.5" cy="0.4" r="0.8"><stop offset="0" stop-color="#C9784A"/><stop offset="1" stop-color="#3B6E8F"/></radialGradient></defs><rect width="600" height="600" fill="url(#g)"/><circle cx="300" cy="280" r="110" fill="#F4E9D8"/></svg>'
)}`;

const longName = {
  en: 'Ananya Prakash Kulkarni-Agarwal-Singhania Deshmukh-Patil-Rao-Kulkarni',
  hi: 'अनन्या प्रकाश कुलकर्णी-अग्रवाल-सिंघानिया देशमुख-पाटील-राव-कुलकर्णी',
  mr: 'अनन्या प्रकाश कुलकर्णी-अग्रवाल-सिंघानिया देशमुख-पाटील-राव-कुलकर्णी'
};

const urlFor = (loc: string, data: unknown) =>
  `${origin}/print/debug-max/durga-simha?lang=${loc}&data=${encodeURIComponent(JSON.stringify(data))}`;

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
    const head = document.querySelector('[data-chitra-head]')!.getBoundingClientRect();
    const slotEl = document.querySelector('[data-chitra-photo]');
    const slot = slotEl?.getBoundingClientRect() ?? null;
    const h1 = document.querySelector('h1')!.getBoundingClientRect();
    const text = article.textContent ?? '';
    return {
      scrollHeight: article.scrollHeight,
      clientHeight: article.clientHeight,
      headTop: head.top,
      headBottom: head.bottom,
      h1Top: h1.top,
      slot: slot ? { x: slot.x, y: slot.y, w: slot.width, h: slot.height } : null,
      text,
      inv: (article.querySelector('[data-chitra-head] p')?.textContent ?? '')
    };
  });
  if (fileName) await page.screenshot({ path: path.join(outDir, fileName), fullPage: true });
  await page.close();
  return info;
}

// 1. Maximum load, three locales, default photo (landscape) is part of maxData.
for (const loc of ['en', 'hi', 'mr'] as const) {
  const data = { ...maxData(loc), templateSlug: 'durga-simha' };
  const info = await render(loc, data, `max-${loc}.png`);
  report(`max load ${loc} scrollHeight == 1123`, info.scrollHeight === A4_H, `scrollHeight ${info.scrollHeight}`);
  report(`max load ${loc} invocation Devanagari`, info.inv.includes('ॐ दुं दुर्गायै'), info.inv);
  if (loc === 'mr') report('max load mr Devanagari digits', /[०-९]/.test(info.text));
  if (loc === 'en') report('max load en latin clock', info.text.includes('6:40 am'), '');
}

// 2. Maximum load with a 60+ character name.
for (const loc of ['en', 'hi', 'mr'] as const) {
  const data = { ...maxData(loc), templateSlug: 'durga-simha', fullName: longName[loc] };
  const info = await render(loc, data, `long-${loc}.png`);
  report(`long name ${loc} scrollHeight == 1123`, info.scrollHeight === A4_H, `scrollHeight ${info.scrollHeight}`);
}

// 3. Photo aspect ratios at the maximum load.
for (const [label, photo] of [
  ['portrait', TEST_PHOTO_PORTRAIT],
  ['square', TEST_PHOTO_SQUARE],
  ['landscape', TEST_PHOTO_LANDSCAPE]
] as const) {
  const data = { ...maxData('en'), templateSlug: 'durga-simha', photo: { src: photo, position: '50% 50%' } };
  const info = await render('en', data, `photo-${label}.png`);
  report(`photo ${label} scrollHeight == 1123`, info.scrollHeight === A4_H, `scrollHeight ${info.scrollHeight}`);
  report(`photo ${label} fills the arch`, Boolean(info.slot && info.slot.h > 150 && info.slot.w > 100), JSON.stringify(info.slot));
}

// 4. Sample (the sample page's own photo-less render is checked separately).
{
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
  const res = await page.goto(`${origin}/print/sample/durga-simha?lang=hi`, { waitUntil: 'networkidle', timeout: 120000 });
  report('sample page responds', Boolean(res?.ok()), `status ${res?.status()}`);
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 60000 });
  const info = await page.evaluate(() => {
    const p = document.querySelector('[data-chitra-photo]');
    return { photoPresent: Boolean(p), scrollHeight: document.querySelector('article')!.scrollHeight };
  });
  report('sample hi has no photo (empty niche)', !info.photoPresent);
  report('sample hi scrollHeight == 1123', info.scrollHeight === A4_H, `scrollHeight ${info.scrollHeight}`);
  await page.screenshot({ path: path.join(outDir, 'sample-hi-empty.png'), fullPage: true });
  await page.close();
}

// 5. No-photo empty niche at the maximum load (header still below the art).
{
  const data = { ...maxData('hi'), templateSlug: 'durga-simha' } as Record<string, unknown>;
  delete data.photo;
  const info = await render('hi', data, 'max-hi-nophoto.png');
  report('max hi no-photo scrollHeight == 1123', info.scrollHeight === A4_H, `scrollHeight ${info.scrollHeight}`);
  report('no-photo header below the Trishul-lotus group', info.headTop >= 330, `head top ${info.headTop.toFixed(1)}`);
}

// 6. Header clears the arch and is below the head group.
{
  const data = { ...maxData('en'), templateSlug: 'durga-simha' };
  const info = await render('en', data);
  report('header top clears art (>= 322 CSS px)', info.headTop >= 322, `head top ${info.headTop.toFixed(1)}`);
  report('header top is below the arch outline (no overlap)', info.headTop >= 352, `head top ${info.headTop.toFixed(1)}`);
}

await browser.close();
await writeFile(path.join(outDir, 'matrix.txt'), results.join('\n') + '\n');
console.log(results.join('\n'));
const failed = results.filter((r) => r.startsWith('FAIL')).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);
