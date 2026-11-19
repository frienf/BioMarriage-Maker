import { chromium } from 'playwright';
import sharp from 'sharp';
import type { DocLocale } from '../src/lib/biodata.ts';

const origin = 'http://localhost:3000';
const A4_H = 1123;
const TEST_PHOTO = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3B6E8F"/><stop offset="1" stop-color="#C9784A"/></linearGradient></defs><rect width="600" height="400" fill="url(#g)"/><circle cx="300" cy="200" r="90" fill="#F4E9D8"/></svg>'
)}`;

const names: Record<DocLocale, string> = {
  en: 'Ananya Prakash Kulkarni-Agarwal-Singhania Deshmukh-Patil-Rao',
  hi: 'अनन्या प्रकाश कुलकर्णी-अग्रवाल-सिंघानिया देशमुख-पाटील-राव',
  mr: 'अनन्या प्रकाश कुलकर्णी-अग्रवाल-सिंघानिया देशमुख-पाटील-राव'
};

const about: Record<DocLocale, string> = {
  en: 'Calm, curious and close to family. Enjoys classical music, weekend treks, reading, cooking, gardening, painting, photography, travelling and learning new languages with friends.',
  hi: 'शांत, जिज्ञासु और परिवार से जुड़ी हुई। शास्त्रीय संगीत, सप्ताहांत की ट्रेकिंग, पढ़ना, खाना बनाना, बागवानी, चित्रकला, फोटोग्राफी, यात्रा और नई भाषाएँ सीखना पसंद है।',
  mr: 'शांत, जिज्ञासू आणि कुटुंबाच्या जवळची. शास्त्रीय संगीत, सप्ताहांतातील ट्रेकिंग, वाचन, स्वयंपाक, बागकाम, चित्रकला, छायाचित्रण, प्रवास आणि नवीन भाषा शिकणे आवडते.'
};

const expectations: Record<DocLocale, string> = {
  en: 'A kind, well-educated and family-oriented partner who values mutual respect, shared goals and a balanced life together in Pune or Mumbai.',
  hi: 'एक दयालु, सुशिक्षित और परिवार-उन्मुख जीवनसाथी जो आपसी सम्मान, साझा लक्ष्यों और पुणे या मुंबई में संतुलित जीवन को महत्व दे।',
  mr: 'एक दयाळू, सुशिक्षित आणि कुटुंबाभिमुख जोडीदार जो परस्पर आदर, सामायिक ध्येये आणि पुणे किंवा मुंबईत संतुलित जीवनाला महत्त्व देतो.'
};

function maxData(loc: DocLocale) {
  return {
    templateSlug: 'lakshmi-padma-cream',
    docLocale: loc,
    fullName: names[loc],
    profileType: 'bride' as const,
    dob: '1997-03-14',
    tob: '06:40',
    pob: loc === 'en' ? 'Pune' : loc === 'hi' ? 'प्रयागराज' : 'पुणे',
    heightCm: 163,
    religion: loc === 'en' ? 'Hindu' : loc === 'hi' ? 'हिंदू' : 'हिंदू',
    caste: loc === 'en' ? 'Maratha' : loc === 'hi' ? 'मराठा' : 'मराठा',
    motherTongue: loc === 'en' ? 'Marathi' : loc === 'hi' ? 'मराठी' : 'मराठी',
    nativePlace: loc === 'en' ? 'Satara, Maharashtra' : loc === 'hi' ? 'सातारा, महाराष्ट्र' : 'सातारा, महाराष्ट्र',
    diet: 'vegetarian' as const,
    complexion: loc === 'en' ? 'Wheatish' : loc === 'hi' ? 'गेहुँआ' : 'गव्हाळ',
    education: [
      { qualification: loc === 'en' ? 'M.Sc. Data Science' : 'एम.एस्सी. (डेटा सायन्स)', institution: loc === 'en' ? 'Pune University' : 'सावित्रीबाई फुले पुणे विद्यापीठ', year: '2020' },
      { qualification: loc === 'en' ? 'B.Sc. Statistics' : 'बी.एस्सी. (सांख्यिकी)', institution: loc === 'en' ? 'Fergusson College' : 'फर्ग्युसन महाविद्यालय', year: '2018' },
      { qualification: loc === 'en' ? 'HSC' : 'बारावी', institution: loc === 'en' ? 'Abasaheb Garware College' : 'अबासाहेब गरवारे महाविद्यालय', year: '2016' }
    ],
    occupation: loc === 'en' ? 'Senior Data Analyst and Machine Learning Engineer' : 'वरिष्ठ डेटा विश्लेषक आणि मशीन लर्निंग अभियंता',
    employer: loc === 'en' ? 'Healthcare technology and AI startup' : 'आरोग्य तंत्रज्ञान आणि एआय स्टार्टअप',
    workLocation: loc === 'en' ? 'Pune' : loc === 'hi' ? 'पुणे' : 'पुणे',
    income: loc === 'en' ? '₹25,00,000 per annum' : '₹२५,००,००० प्रति वर्ष',
    showFamily: true,
    fatherName: loc === 'en' ? 'Prakash Kulkarni' : 'प्रकाश कुलकर्णी',
    fatherOccupation: loc === 'en' ? 'Retired bank manager and financial consultant' : 'निवृत्त बँक व्यवस्थापक आणि आर्थिक सल्लागार',
    motherName: loc === 'en' ? 'Smita Kulkarni' : 'स्मिता कुलकर्णी',
    motherOccupation: loc === 'en' ? 'School teacher and principal' : 'शाळेतील शिक्षिका आणि मुख्याध्यापिका',
    siblings: [
      { relation: 'brother' as const, name: loc === 'en' ? 'Rohan Kulkarni' : 'रोहन कुलकर्णी', note: loc === 'en' ? 'younger, B.Tech final year' : 'धाकटा, बी.टेक. अंतिम वर्ष' },
      { relation: 'sister' as const, name: loc === 'en' ? 'Isha Kulkarni' : 'ईशा कुलकर्णी', note: loc === 'en' ? 'elder, MBA graduate' : 'मोठी, एमबीए' },
      { relation: 'brother' as const, name: loc === 'en' ? 'Siddharth Kulkarni' : 'सिद्धार्थ कुलकर्णी', note: loc === 'en' ? 'youngest, medical student' : 'सर्वात धाकटा, वैद्यकीय विद्यार्थी' },
      { relation: 'sister' as const, name: loc === 'en' ? 'Meera Kulkarni' : 'मीरा कुलकर्णी', note: loc === 'en' ? 'elder, software engineer' : 'मोठी, सॉफ्टवेअर अभियंता' }
    ],
    familyType: 'nuclear' as const,
    familyNativePlace: loc === 'en' ? 'Satara, Maharashtra' : 'सातारा, महाराष्ट्र',
    showHoroscope: true,
    rashi: loc === 'en' ? 'Mesh' : 'मेष',
    nakshatra: loc === 'en' ? 'Ashwini' : 'अश्विनी',
    gotra: 'काश्यप',
    manglik: 'no' as const,
    gan: loc === 'en' ? 'Deva' : 'देव',
    nadi: loc === 'en' ? 'Madhya' : 'मध्य',
    charan: '2',
    about: about[loc],
    expectations: expectations[loc],
    contactName: loc === 'en' ? 'Prakash Kulkarni' : 'प्रकाश कुलकर्णी',
    phone: '+91 98000 00010',
    altPhone: '+91 96000 00034',
    email: 'ananya.kulkarni@example.com',
    address: loc === 'en' ? 'Kothrud, Pune, Maharashtra 411029, India' : 'कोथरूड, पुणे, महाराष्ट्र ४११०२९, भारत',
    photo: { src: TEST_PHOTO, position: '50% 50%' }
  };
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1 });
const over: string[] = [];
for (const loc of ['en', 'hi', 'mr'] as DocLocale[]) {
  const data = maxData(loc);
  const url = `${origin}/print/debug-max/lakshmi-padma-cream?lang=${loc}&data=${encodeURIComponent(JSON.stringify(data))}`;
  const res = await page.goto(url, { waitUntil: 'networkidle' });
  if (!res?.ok()) throw new Error(`${url} -> ${res?.status()}`);
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 20000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  const info = await page.evaluate(() => {
    const article = document.querySelector('article')!;
    const head = document.querySelector('[data-chitra-head]')!.getBoundingClientRect();
    const body = document.querySelector('[data-chitra-body]')!.getBoundingClientRect();
    const h1 = document.querySelector('h1')!.getBoundingClientRect();
    const photo = document.querySelector('[data-chitra-photo]')?.getBoundingClientRect() ?? null;
    const lines = [...document.querySelectorAll('[data-chitra-body] section')].map((s) => {
      const r = s.getBoundingClientRect();
      return { title: s.querySelector('h2')?.textContent, top: r.top, bottom: r.bottom, left: r.left, right: r.right };
    });
    return {
      scrollHeight: article.scrollHeight,
      head: { top: head.top, bottom: head.bottom },
      body: { top: body.top, bottom: body.bottom },
      h1: { top: h1.top, bottom: h1.bottom, left: h1.left, right: h1.right },
      photo: photo ? { top: photo.top, bottom: photo.bottom, left: photo.left, right: photo.right } : null,
      lines,
      text: article.innerText
    };
  });
  const delta = info.scrollHeight - A4_H;
  console.log(`${delta > 2 ? 'OVER' : 'ok  '} ${loc} scrollHeight=${info.scrollHeight} header=${info.head.top}..${info.head.bottom} body=${info.body.top}..${info.body.bottom} h1=${info.h1.top}..${info.h1.bottom}`);
  console.log('  sections:', info.lines.map((l) => `${l.title}(${Math.round(l.top)}..${Math.round(l.bottom)})`).join(' '));
  if (delta > 2) over.push(`${loc} +${delta}px`);
  const shot = await page.locator('.print-sheet').first().screenshot();
  await sharp(shot).jpeg({ quality: 92 }).toFile(`reference/lakshmi-padma-cream-max-${loc}.jpg`);
  if (loc === 'mr') {
    const t = info.text;
    console.log('  mr digits sample:', t.match(/[०-९]+/g)?.slice(0, 12).join(', '));
  }
}
await browser.close();
if (over.length) {
  console.error(`\n${over.length} max-load case(s) clip: ${over.join(', ')}`);
  process.exit(1);
}
console.log('\nmax load fits all locales.');
