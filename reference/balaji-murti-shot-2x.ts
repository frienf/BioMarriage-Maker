/**
 * Render the balaji-murti sheet for the Phase 5 verification matrix:
 * sample and maximum load, en/hi/mr, with and without a photo, at three
 * photo aspect ratios. Screenshots the article element at 1x (794x1123).
 */
import { chromium } from 'playwright';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const outDir = path.resolve('reference/balaji-murti-shots-2x');
const { mkdir } = await import('node:fs/promises');
await mkdir(outDir, { recursive: true });

const photo = (w: number, h: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3B6E8F"/><stop offset="1" stop-color="#C9784A"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/><circle cx="${Math.round(w / 2)}" cy="${Math.round(h * 0.4)}" r="${Math.round(Math.min(w, h) * 0.18)}" fill="#F4E9D8"/></svg>`
  )}`;

const PHOTOS = {
  portrait: photo(400, 600),
  square: photo(500, 500),
  landscape: photo(600, 400)
};

const names: Record<string, string> = {
  en: 'Ananya Prakash Kulkarni Deshmukh Patil Joshi Deshpande Gokhale',
  hi: 'अनन्या प्रकाश कुलकर्णी देशमुख पाटील जोशी देशपांडे गोखले',
  mr: 'अनन्या प्रकाश कुलकर्णी देशमुख पाटील जोशी देशपांडे गोखले'
};

const expectations: Record<string, string> = {
  en: 'A kind, well-educated partner who values family, enjoys classical music and travel, is settled in Pune or Mumbai, and comes from a home where respect and laughter are shared equally by everyone.',
  hi: 'सुशिक्षित, समझदार और परिवार को महत्व देने वाला जीवनसाथी, जो संगीत और यात्रा में रुचि रखता हो, पुणे या मुंबई में स्थायी हो, और जिसके परिवार में आपसी सम्मान और खुशी सबके साथ बराबरी से बाँटी जाती हो।',
  mr: 'सुशिक्षित, समजूतदार आणि कुटुंबाला महत्त्व देणारा जोडीदार, ज्याला संगीत आणि प्रवासात रुची आहे, पुणे किंवा मुंबईत स्थायिक आहे, आणि ज्याच्या कुटुंबात परस्पर आदर आणि आनंद सर्वांसोबत समानपणे वाटला जातो.'
};

function maxPayload(locale: string, withPhoto: boolean, photoKey: keyof typeof PHOTOS = 'landscape') {
  const data: Record<string, unknown> = {
    templateSlug: 'balaji-murti',
    docLocale: locale,
    fullName: names[locale],
    profileType: 'bride',
    dob: '1997-03-14',
    tob: '06:40',
    pob: 'Pune, Maharashtra',
    heightCm: 163,
    religion: 'Hindu',
    caste: 'Brahmin',
    motherTongue: 'Marathi',
    nativePlace: 'Satara, Maharashtra',
    diet: 'vegetarian',
    complexion: 'Wheatish',
    education: [
      { qualification: 'M.Sc. Data Science', institution: 'Savitribai Phule Pune University', year: '2020' },
      { qualification: 'B.Sc. Statistics', institution: 'Fergusson College, Pune', year: '2018' },
      { qualification: 'Higher Secondary Certificate', institution: 'Sadhana Vidyalaya, Satara', year: '2015' }
    ],
    occupation: 'Senior Data Analyst',
    employer: 'Healthcare technology and analytics',
    workLocation: 'Pune',
    income: '₹18–22 lakh per annum',
    showFamily: true,
    fatherName: 'Prakash Ramchandra Kulkarni',
    fatherOccupation: 'Retired bank manager, State Bank of India',
    motherName: 'Smita Prakash Kulkarni',
    motherOccupation: 'School teacher, secondary section',
    siblings: [
      { relation: 'brother', name: 'Rohan', note: 'younger, B.Tech final year' },
      { relation: 'sister', name: 'Mrunal', note: 'elder, married, teacher' },
      { relation: 'brother', name: 'Aditya', note: 'younger, chartered accountant' },
      { relation: 'sister', name: 'Neha', note: 'younger, M.A. English' }
    ],
    familyType: 'nuclear',
    familyNativePlace: 'Satara, Maharashtra',
    showHoroscope: true,
    rashi: 'Mesh',
    nakshatra: 'Ashwini',
    gotra: 'Kashyap',
    manglik: 'no',
    gan: 'Deva',
    nadi: 'Adi',
    charan: 'First',
    about: 'Calm, curious and close to family. Enjoys classical music, weekend treks and cooking. Volunteers at a local animal shelter and reads widely.',
    expectations: expectations[locale],
    contactName: 'Prakash Ramchandra Kulkarni',
    phone: '+91 98000 00010',
    altPhone: '+91 98000 00011',
    email: 'prakash.kulkarni@example.com',
    address: '12, Kothrud Residency, Paud Road, Kothrud, Pune, Maharashtra 411038'
  };
  if (withPhoto) data.photo = { src: PHOTOS[photoKey], position: '50% 50%' };
  return JSON.stringify(data);
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });

async function shot(url: string, out: string) {
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 20000 });
  const article = await page.$('article');
  if (!article) throw new Error('no article for ' + url);
  await article.screenshot({ path: out });
  console.log('wrote', out);
}

// Sample, empty and with the landscape test photo
for (const lang of ['en', 'hi', 'mr']) {
  await shot(`${origin}/print/sample/balaji-murti?lang=${lang}`, `${outDir}/sample-${lang}.png`);
  await shot(`${origin}/print/sample/balaji-murti?lang=${lang}&photo=1`, `${outDir}/sample-${lang}-photo.png`);
}
// Maximum load, empty and with photos in all three aspect ratios
for (const lang of ['en', 'hi', 'mr']) {
  await shot(`${origin}/print/debug-max/balaji-murti?lang=${lang}&data=${encodeURIComponent(maxPayload(lang, false))}`, `${outDir}/max-${lang}.png`);
  await shot(`${origin}/print/debug-max/balaji-murti?lang=${lang}&data=${encodeURIComponent(maxPayload(lang, true, 'landscape'))}`, `${outDir}/max-${lang}-landscape.png`);
  await shot(`${origin}/print/debug-max/balaji-murti?lang=${lang}&data=${encodeURIComponent(maxPayload(lang, true, 'square'))}`, `${outDir}/max-${lang}-square.png`);
  await shot(`${origin}/print/debug-max/balaji-murti?lang=${lang}&data=${encodeURIComponent(maxPayload(lang, true, 'portrait'))}`, `${outDir}/max-${lang}-portrait.png`);
}
// Metrics for report: scrollHeight and overflow marker
const metrics = await page.evaluate(() => null);
await browser.close();
console.log('matrix done');
