import { chromium } from 'playwright';

const origin = 'http://localhost:3000';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1 });

const makeSvg = (w: number, h: number, label: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#3B6E8F"/><circle cx="${w / 2}" cy="${h / 2}" r="${Math.min(w, h) / 3}" fill="#F4E9D8"/><text x="${w / 2}" y="${h / 2 + 8}" font-size="48" text-anchor="middle" fill="#2B2116">${label}</text></svg>`
  )}`;

// The debug-max page accepts a full payload; use the sample and swap the photo.
async function shot(label: string, w: number, h: number) {
  const photo = makeSvg(w, h, label);
  const data = {
    templateSlug: 'balaji-namam',
    docLocale: 'en',
    fullName: 'Ananya Prakash Kulkarni',
    profileType: 'bride',
    dob: '1997-03-14',
    tob: '06:40',
    pob: 'Pune',
    heightCm: 163,
    religion: 'Hindu',
    motherTongue: 'Marathi',
    nativePlace: 'Satara',
    diet: 'vegetarian',
    education: [{ qualification: 'M.Sc. Data Science', institution: 'Pune University', year: '2020' }],
    occupation: 'Senior Data Analyst',
    workLocation: 'Pune',
    showFamily: true,
    fatherName: 'Prakash Kulkarni',
    motherName: 'Smita Kulkarni',
    siblings: [{ relation: 'brother', name: 'Rohan', note: 'younger' }],
    showHoroscope: true,
    rashi: 'Mesh',
    manglik: 'no',
    contactName: 'Prakash Kulkarni',
    phone: '+91 98000 00010',
    photo: { src: photo, position: '50% 50%' }
  };
  const params = new URLSearchParams({ lang: 'en', data: JSON.stringify(data) });
  await page.goto(`${origin}/print/debug-max/balaji-namam?${params}`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30000 });
  const article = await page.$('article');
  await article!.screenshot({ path: `reference/balaji-namam-photo-${label}.png` });
  console.log('wrote', `reference/balaji-namam-photo-${label}.png`);
}

await shot('portrait', 400, 600);
await shot('square', 500, 500);
await shot('landscape', 600, 400);
await browser.close();
