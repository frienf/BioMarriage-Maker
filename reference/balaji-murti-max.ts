/**
 * Maximum-load fit check for balaji-murti.
 * Every optional field, four siblings, three education rows, a 150-char
 * expectations paragraph, a 60+ char name. Runs en/hi/mr, with/without photo.
 */
import { chromium } from 'playwright';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const browser = await chromium.launch();
const page = await browser.newPage();

const PHOTO = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3B6E8F"/><stop offset="1" stop-color="#C9784A"/></linearGradient></defs><rect width="600" height="400" fill="url(#g)"/><circle cx="300" cy="200" r="90" fill="#F4E9D8"/></svg>'
)}`;

const names: Record<string, string> = {
  en: 'Ananya Prakash Kulkarni Deshmukh Patil Joshi Deshpande Gokhale',
  hi: 'अनन्या प्रकाश कुलकर्णी देशमुख पाटील जोशी देशपांडे गोखले',
  mr: 'अनन्या प्रकाश कुलकर्णी देशमुख पाटील जोशी देशपांडे गोखले'
};

const expectations: Record<string, string> = {
  en: 'A kind, well-educated partner who values family, enjoys classical music and travel, is settled in Pune or Mumbai, and comes from a home where respect and laughter are shared equally by everyone.',
  hi: 'सुशिक्षित, समझदार और परिवार को महत्व देने वाला जीवनसाथी, जो संगीत और यात्रा में रुचि रखता हो, पुणे या मुंबई में स्थायी हो, और जिसके परिवार में आपसी सम्मान और खुशी सबके साथ बराबरी से बाँटी जाती हो।',
  mr: 'सुशिक्षित, समजूतदार आणि कुटुंबाला महत्त्व देणारा जोडीदार, ज्याला संगीत आणि प्रवासात रुची आहे, पुणे किंवा मुंबईत स्थायिक आहे, आणि ज्याच्या कुटुंबात परस्पर आदर आणि आनंद सर्वांसोबत समानपणे वाटला जातो.',
};

function payload(locale: string, withPhoto: boolean) {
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
  if (withPhoto) data.photo = { src: PHOTO, position: '50% 50%' };
  return JSON.stringify(data);
}

async function measure(locale: string, withPhoto: boolean) {
  const params = new URLSearchParams({ lang: locale, data: payload(locale, withPhoto) });
  const url = `${origin}/print/debug-max/balaji-murti?${params.toString()}`;
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 20000 });
  const result = await page.evaluate(() => {
    const article = document.querySelector('article')!;
    const head = document.querySelector('[data-chitra-head]') as HTMLElement | null;
    const body = document.querySelector('[data-chitra-body]') as HTMLElement | null;
    return {
      scrollHeight: article.scrollHeight,
      headTop: head ? head.getBoundingClientRect().top : null,
      bodyTop: body ? body.getBoundingClientRect().top : null,
      bodyBottom: body ? body.getBoundingClientRect().bottom : null
    };
  });
  console.log(
    `${locale}${withPhoto ? '+photo' : '      '}  scrollHeight=${result.scrollHeight}  headTop=${result.headTop?.toFixed(1)}  bodyTop=${result.bodyTop?.toFixed(1)}  bodyBottom=${result.bodyBottom?.toFixed(1)}`
  );
}

for (const locale of ['en', 'hi', 'mr']) {
  await measure(locale, false);
  await measure(locale, true);
}

await browser.close();
