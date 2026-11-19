import { chromium } from 'playwright';

const origin = 'http://localhost:3000';
const browser = await chromium.launch();
const page = await browser.newPage();

const names: Record<string, string> = {
  en: 'Ananya Prakash Kulkarni Deshmukh Patil Joshi Deshpande Gokhale',
  hi: 'अनन्या प्रकाश कुलकर्णी देशमुख पाटील जोशी देशपांडे गोखले जोशी',
  mr: 'अनन्या प्रकाश कुलकर्णी देशमुख पाटील जोशी देशपांडे गोखले जोशी'
};

for (const lang of ['en', 'hi', 'mr']) {
  // Start from the sample, then override only the name: the sample page already
  // has every section, so we can pass a debug payload built from known values.
  const data: Record<string, unknown> = {
    templateSlug: 'balaji-namam',
    docLocale: lang,
    fullName: names[lang],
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
    address: 'Kothrud, Pune'
  };
  const params = new URLSearchParams({ lang, data: JSON.stringify(data) });
  await page.goto(`${origin}/print/debug-max/balaji-namam?${params}`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30000 });
  const r = await page.evaluate(() => {
    const a = document.querySelector('article')!;
    const h = document.querySelector('[data-chitra-head]') as HTMLElement;
    const b = document.querySelector('[data-chitra-body]') as HTMLElement;
    const h1 = h?.querySelector('h1') as HTMLElement;
    return {
      scrollHeight: a.scrollHeight,
      headH: +h.getBoundingClientRect().height.toFixed(1),
      nameH: +h1.getBoundingClientRect().height.toFixed(1),
      bodyTop: +b.getBoundingClientRect().top.toFixed(1),
      bodyBottom: +b.getBoundingClientRect().bottom.toFixed(1)
    };
  });
  console.log(lang, JSON.stringify(r));
}
await browser.close();
