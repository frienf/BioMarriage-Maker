import sharp from 'sharp';
import { chromium } from 'playwright';
import { readFileSync, writeFileSync } from 'node:fs';
const origin = process.env.APP_ORIGIN ?? 'http://localhost:3001';
async function photo(w, h, r, g, b, file) {
  const svg = `<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="rgb(${r},${g},${b})"/><rect x="${Math.round(w * 0.4)}" y="${Math.round(h * 0.4)}" width="${Math.round(w * 0.2)}" height="${Math.round(h * 0.2)}" fill="white"/></svg>`;
  await sharp(Buffer.from(svg)).jpeg().toFile(file);
  return 'data:image/jpeg;base64,' + readFileSync(file).toString('base64');
}
const pPortrait = await photo(400, 600, 150, 30, 30, 'reference/jagannath-soft-photo-portrait-src.jpg');
const pSquare = await photo(500, 500, 30, 120, 40, 'reference/jagannath-soft-photo-square-src.jpg');
const pLandscape = await photo(700, 400, 30, 60, 150, 'reference/jagannath-soft-photo-landscape-src.jpg');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
async function shoot(url, file) {
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30000 });
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 600));
  await page.screenshot({ path: file, fullPage: false });
  console.log(file);
}
for (const loc of ['en', 'hi', 'mr']) {
  await shoot(`${origin}/print/debug-max/jagannath-soft?lang=${loc}&data=${encodeURIComponent(JSON.stringify({ templateSlug: 'jagannath-soft', docLocale: loc, fullName: loc === 'mr' || loc === 'hi' ? 'अनन्या प्रकाश कुलकर्णी' : 'Ananya Prakash Kulkarni', profileType: 'bride', dob: '1997-03-14', showFamily: true, fatherName: 'Prakash Kulkarni', showHoroscope: true, photo: { src: pPortrait } }))}`, `reference/jagannath-soft-photo-portrait-${loc}.png`);
}
await shoot(`${origin}/print/debug-max/jagannath-soft?lang=en&data=${encodeURIComponent(JSON.stringify({ templateSlug: 'jagannath-soft', docLocale: 'en', fullName: 'Ananya Prakash Kulkarni', profileType: 'bride', dob: '1997-03-14', showFamily: true, fatherName: 'Prakash Kulkarni', showHoroscope: true, photo: { src: pSquare } }))}`, `reference/jagannath-soft-photo-square-en.png`);
await shoot(`${origin}/print/debug-max/jagannath-soft?lang=en&data=${encodeURIComponent(JSON.stringify({ templateSlug: 'jagannath-soft', docLocale: 'en', fullName: 'Ananya Prakash Kulkarni', profileType: 'bride', dob: '1997-03-14', showFamily: true, fatherName: 'Prakash Kulkarni', showHoroscope: true, photo: { src: pLandscape } }))}`, `reference/jagannath-soft-photo-landscape-en.png`);
await shoot(`${origin}/print/debug-max/jagannath-soft?lang=en&data=${encodeURIComponent(JSON.stringify({ templateSlug: 'jagannath-soft', docLocale: 'en', fullName: 'Ananya Prakash Kulkarni', profileType: 'bride', dob: '1997-03-14', showFamily: true, fatherName: 'Prakash Kulkarni', showHoroscope: true }))}`, `reference/jagannath-soft-empty-en.png`);
// gallery card ~200px: use sample page scaled screenshot via clip
await page.setViewportSize({ width: 250, height: 353 });
await shoot(`${origin}/print/sample/jagannath-soft?lang=en`, `reference/jagannath-soft-card-200.png`);
await browser.close();
console.log('done');
