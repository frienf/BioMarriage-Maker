/**
 * Measure the live text boxes for balaji-namam with the frame art hidden, so
 * only text is measured. Reports each element's bounding box.
 */
import { chromium } from 'playwright';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1 });

const data = {
  templateSlug: 'balaji-namam',
  docLocale: 'en',
  fullName: 'Ananya Prakash Kulkarni Deshmukh Patil Joshi Deshpande',
  profileType: 'bride',
  dob: '1997-03-14',
  tob: '06:40',
  pob: 'Pune',
  heightCm: 163,
  religion: 'Hindu',
  caste: 'Brahmin',
  motherTongue: 'Marathi',
  nativePlace: 'Satara',
  diet: 'vegetarian',
  complexion: 'Wheatish',
  education: [
    { qualification: 'M.Sc. Data Science', institution: 'Pune University', year: '2020' },
    { qualification: 'B.Sc. Statistics', institution: 'Fergusson College', year: '2018' },
    { qualification: 'HSC', institution: 'Sadhana Vidyalaya', year: '2015' }
  ],
  occupation: 'Senior Data Analyst',
  employer: 'Healthcare technology',
  workLocation: 'Pune',
  income: 'Rs 18-22 lakh',
  showFamily: true,
  fatherName: 'Prakash Kulkarni',
  fatherOccupation: 'Retired bank manager',
  motherName: 'Smita Kulkarni',
  motherOccupation: 'School teacher',
  siblings: [
    { relation: 'brother', name: 'Rohan', note: 'younger' },
    { relation: 'sister', name: 'Mrunal', note: 'elder' },
    { relation: 'brother', name: 'Aditya', note: 'younger' },
    { relation: 'sister', name: 'Neha', note: 'younger' }
  ],
  familyType: 'nuclear',
  familyNativePlace: 'Satara',
  showHoroscope: true,
  rashi: 'Mesh',
  nakshatra: 'Ashwini',
  gotra: 'Kashyap',
  manglik: 'no',
  gan: 'Deva',
  nadi: 'Adi',
  charan: 'First',
  about: 'Calm, curious and close to family.',
  expectations: 'A kind, well-educated partner who values family and is settled in Pune or Mumbai.',
  contactName: 'Prakash Kulkarni',
  phone: '+91 98000 00010',
  altPhone: '+91 98000 00011',
  email: 'prakash@example.com',
  address: '12, Kothrud Residency, Paud Road, Pune 411038'
};

const params = new URLSearchParams({ lang: 'en', data: JSON.stringify(data) });
await page.goto(`${origin}/print/debug-max/balaji-namam?${params}`, { waitUntil: 'networkidle' });
await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 20000 });

// Hide the frame art and any photo so only live text remains.
await page.addStyleTag({ content: 'article > img { visibility: hidden !important; } [data-chitra-photo] { visibility: hidden !important; }' });

const boxes = await page.evaluate(() => {
  const pick = (sel: string) => {
    const el = document.querySelector(sel) as HTMLElement | null;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), right: +r.right.toFixed(1), bottom: +r.bottom.toFixed(1) };
  };
  const article = document.querySelector('article')!.getBoundingClientRect();
  const header = document.querySelector('[data-chitra-head]') as HTMLElement;
  const body = document.querySelector('[data-chitra-body]') as HTMLElement;
  const h1 = header?.querySelector('h1') as HTMLElement;
  const firstP = header?.querySelector('p') as HTMLElement;
  const spacer = document.querySelector('[aria-hidden="true"][style*="float"]') as HTMLElement;
  return {
    article: { x: article.x, y: article.y, w: article.width, h: article.height },
    header: pick('[data-chitra-head]'),
    invocation: firstP ? (() => { const r = firstP.getBoundingClientRect(); return { x:+r.x.toFixed(1), y:+r.y.toFixed(1), w:+r.width.toFixed(1), h:+r.height.toFixed(1), right:+r.right.toFixed(1), bottom:+r.bottom.toFixed(1) }; })() : null,
    name: h1 ? (() => { const r = h1.getBoundingClientRect(); return { x:+r.x.toFixed(1), y:+r.y.toFixed(1), w:+r.width.toFixed(1), h:+r.height.toFixed(1), right:+r.right.toFixed(1), bottom:+r.bottom.toFixed(1) }; })() : null,
    body: pick('[data-chitra-body]'),
    spacer: spacer ? (() => { const r = spacer.getBoundingClientRect(); return { x:+r.x.toFixed(1), y:+r.y.toFixed(1), w:+r.width.toFixed(1), h:+r.height.toFixed(1), right:+r.right.toFixed(1), bottom:+r.bottom.toFixed(1) }; })() : null,
    sections: [...document.querySelectorAll('[data-chitra-body] section')].map((s) => {
      const r = s.getBoundingClientRect();
      return { y:+r.y.toFixed(1), bottom:+r.bottom.toFixed(1), x:+r.x.toFixed(1), right:+r.right.toFixed(1) };
    })
  };
});

console.log(JSON.stringify(boxes, null, 2));
await browser.close();
