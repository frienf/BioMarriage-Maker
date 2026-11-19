// Photo + empty-state verification for lakshmi-padma-cream.
import { chromium } from 'playwright';
import sharp from 'sharp';
import type { DocLocale } from '../src/lib/biodata.ts';

const origin = 'http://localhost:3000';
function photoUri(w: number, h: number, colour: string) {
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${colour}"/><circle cx="${w / 2}" cy="${h / 2}" r="${Math.min(w, h) / 4}" fill="#F4E9D8"/></svg>`
  )}`;
}
function sampleData(loc: DocLocale, photo?: { src: string; position: string }) {
  return {
    templateSlug: 'lakshmi-padma-cream', docLocale: loc,
    fullName: 'Test Person', profileType: 'bride',
    dob: '1997-03-14', tob: '06:40', pob: 'Pune', heightCm: 163,
    religion: 'Hindu', motherTongue: 'Marathi', nativePlace: 'Satara',
    diet: 'vegetarian', education: [{ qualification: 'M.Sc.', institution: 'PU', year: '2020' }],
    occupation: 'Analyst', workLocation: 'Pune',
    showFamily: true, fatherName: 'Prakash', motherName: 'Smita',
    siblings: [], familyType: 'nuclear',
    showHoroscope: true, rashi: 'Mesh', nakshatra: 'Ashwini', gotra: 'Kashyap', manglik: 'no',
    about: 'Short about.', expectations: 'Short expectations.',
    contactName: 'Prakash', phone: '+91 98000 00010', address: 'Kothrud, Pune',
    ...(photo ? { photo } : {})
  };
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });

async function shot(loc: DocLocale, name: string, photo?: { src: string; position: string }) {
  const data = sampleData(loc, photo);
  const url = `${origin}/print/debug-max/lakshmi-padma-cream?lang=${loc}&data=${encodeURIComponent(JSON.stringify(data))}`;
  const res = await page.goto(url, { waitUntil: 'networkidle' });
  if (!res?.ok()) throw new Error(url);
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 20000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  const info = await page.evaluate(() => {
    const a = document.querySelector('article')!;
    const p = document.querySelector('[data-chitra-photo]')?.getBoundingClientRect() ?? null;
    return { scrollHeight: a.scrollHeight, photo: p ? { x: p.x, y: p.y, w: p.width, h: p.height } : null };
  });
  console.log(name, 'scrollHeight', info.scrollHeight, 'photo', info.photo ? `${Math.round(info.photo.x)},${Math.round(info.photo.y)} ${Math.round(info.photo.w)}x${Math.round(info.photo.h)}` : 'none');
  const png = await page.locator('.print-sheet').first().screenshot();
  await sharp(png).jpeg({ quality: 92 }).toFile(`reference/lakshmi-padma-cream-${name}.jpg`);
  // 4x arch crop (CSS 539..689 x 124..340 -> at 2x screenshot scale)
  const buf = await sharp(png).toBuffer();
  const meta = await sharp(buf).metadata();
  const sx = meta.width! / 794, sy = meta.height! / 1123;
  await sharp(buf).extract({ left: Math.round(510 * sx), top: Math.round(100 * sy), width: Math.round(210 * sx), height: Math.round(270 * sy) }).jpeg({ quality: 95 }).toFile(`reference/lakshmi-padma-cream-${name}-arch.jpg`);
}

await shot('en', 'empty-en');
await shot('en', 'photo-portrait', { src: photoUri(600, 900, '#3B6E8F'), position: '50% 50%' });
await shot('en', 'photo-square', { src: photoUri(600, 600, '#8A5A20'), position: '50% 50%' });
await shot('en', 'photo-landscape', { src: photoUri(900, 600, '#7A2A1C'), position: '50% 50%' });
await browser.close();
console.log('done');
