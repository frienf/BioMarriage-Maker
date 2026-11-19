import { chromium } from 'playwright';
import sharp from 'sharp';

const origin = 'http://localhost:3000';
const svg = (w: number, h: number, a: string, b: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/><circle cx="${w / 2}" cy="${h / 2}" r="${Math.min(w, h) * 0.28}" fill="#F4E9D8"/><circle cx="${w / 2}" cy="${h / 2}" r="${Math.min(w, h) * 0.10}" fill="#3A2A1A"/></svg>`
  )}`;

const photos = {
  portrait: svg(400, 600, '#3B6E8F', '#C9784A'),
  square: svg(600, 600, '#2F6B4F', '#D9A21B'),
  landscape: svg(600, 400, '#5A2E6B', '#C25A3A')
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1 });
const res = await page.goto(`${origin}/print/sample/shankha-mandala?lang=en&photo=1`, { waitUntil: 'networkidle' });
if (!res?.ok()) throw new Error(`page ${res?.status()}`);
await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 20000 });
await page.evaluate(() => document.fonts.ready);

for (const [name, src] of Object.entries(photos)) {
  await page.evaluate((s) => {
    const img = document.querySelector<HTMLImageElement>('[data-chitra-photo] img')!;
    img.src = s;
    return img.decode();
  }, src);
  await page.waitForTimeout(150);
  const slot = await page.locator('[data-chitra-photo]').screenshot();
  const meta = await sharp(slot).metadata();
  await sharp(slot).resize(meta.width! * 4, meta.height! * 4, { kernel: 'nearest' }).png().toFile(`reference/shankha-photo-${name}-4x.png`);
  // Sample the ring of pixels just inside the circular clip for beige.
  const raw = await sharp(slot).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { data, info } = raw;
  const cx = (info.width - 1) / 2, cy = (info.height - 1) / 2;
  const r = info.width / 2 - 1.5;
  let beige = 0, total = 0;
  for (let a = 0; a < 360; a += 1) {
    const x = Math.round(cx + r * Math.cos((a * Math.PI) / 180));
    const y = Math.round(cy + r * Math.sin((a * Math.PI) / 180));
    if (x < 0 || y < 0 || x >= info.width || y >= info.height) continue;
    const i = (y * info.width + x) * 3;
    const [R, G, B] = [data[i], data[i + 1], data[i + 2]];
    total++;
    // the design's empty-opening beige is ~#E4D2AE to #F0E1C0; the test photos are saturated
    if (R > 205 && G > 180 && B > 135 && R - B < 100) beige++;
  }
  console.log(`${name}: slot ${info.width}x${info.height}, beige ring pixels ${beige}/${total}`);
  await sharp(await page.locator('.print-sheet').first().screenshot()).jpeg({ quality: 92 }).toFile(`reference/shankha-photo-${name}.jpg`);
}
await browser.close();
