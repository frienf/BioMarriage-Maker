// Render matrix for shiva-ghanta: en/hi/mr x {sample, sample+photo, debug-max 60-char name (none|portrait|square|landscape photo)}.
// Needs the dev server: APP_ORIGIN (default http://localhost:3005).
// Run from repo root: node --experimental-strip-types reference/shiva-ghanta-matrix.mjs
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3005';
const outDir = 'reference/shiva-ghanta-matrix';
mkdirSync(outDir, { recursive: true });

const photo = (w, h) => 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="g" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#3B6E8F"/><stop offset="1" stop-color="#C9784A"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/><circle cx="${w / 2}" cy="${h / 2 - 30}" r="70" fill="#F4E9D8"/></svg>`);

const base = (fullName) => ({
  fullName, profileType: 'bride', dob: '1996-07-22', tob: '08:15', pob: 'Kolhapur',
  heightCm: 162, religion: 'Hindu', motherTongue: 'Marathi', nativePlace: 'Kolhapur, Maharashtra',
  diet: 'vegetarian',
  education: [{ qualification: 'M.A. Sanskrit', institution: 'Shivaji University, Kolhapur', year: '2019' }],
  occupation: 'School Teacher', employer: 'Local school', workLocation: 'Kolhapur',
  showFamily: true,
  fatherName: 'Rajesh Joshi', fatherOccupation: 'Retired teacher',
  motherName: 'Sneha Joshi', motherOccupation: 'Homemaker',
  siblings: [{ relation: 'sister', name: 'Deepa', note: 'younger, M.Sc.' }],
  familyType: 'nuclear', familyNativePlace: 'Kolhapur, Maharashtra',
  showHoroscope: true, rashi: 'Vrishabha', nakshatra: 'Rohini', gotra: 'Kashyap', manglik: 'no',
  about: 'Calm, cultured and close to family. Enjoys music and reading.',
  expectations: 'A cultured, well-educated and family-oriented partner. Kolhapur or Pune preferred.',
  contactName: 'Rajesh Joshi', phone: '+91 97000 00022', address: 'Ravivar Peth, Kolhapur'
});

const LONG = {
  en: 'Meenakshi Paranjpe Deshpande Patwardhan Kulkarni Joshi Thackeray Mathur',
  hi: 'मीनल परांजपे देशपांडे पटवर्धन कुलकर्णी जोशी ठाकरे मिश्रा पाटील गुप्ता',
  mr: 'मीनल परांजपे देशपांडे पटवर्धन कुलकर्णी जोशी ठाकरे मिश्रा पाटील गुप्ता'
};
const ASPECTS = { portrait: [400, 600], square: [500, 500], landscape: [600, 400] };

const cases = [];
for (const lang of ['en', 'hi', 'mr']) {
  cases.push([`${lang}-sample`, `${origin}/print/sample/shiva-ghanta?lang=${lang}`]);
  cases.push([`${lang}-photo`, `${origin}/print/sample/shiva-ghanta?lang=${lang}&photo=1`]);
  const payload = base(LONG[lang]);
  cases.push([`${lang}-max`, `${origin}/print/debug-max/shiva-ghanta?lang=${lang}&data=${encodeURIComponent(JSON.stringify(payload))}`]);
  for (const [aspect, [w, h]] of Object.entries(ASPECTS)) {
    const p = { ...payload, photo: { src: photo(w, h), position: '50% 50%' } };
    cases.push([`${lang}-max-${aspect}`, `${origin}/print/debug-max/shiva-ghanta?lang=${lang}&data=${encodeURIComponent(JSON.stringify(p))}`]);
  }
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
for (const [name, url] of cases) {
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30000 });
  await page.screenshot({ path: `${outDir}/${name}.png`, fullPage: true });
  console.log('saved', name);
}
await browser.close();
console.log('done');
