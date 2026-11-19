// Kamadeva max-load fit check via debug page /print/debug-max/kamadeva?lang=xx&data=JSON
import { chromium } from 'playwright';

const origin = 'http://localhost:3000';
const A4_H = 1123;

const base = (loc: string) => ({
  templateSlug: 'kamadeva',
  docLocale: loc,
  fullName: loc === 'en' ? 'Ananya Prakash Kulkarni-Agarwal-Singhania Deshmukh-Patil-Rao' : (loc === 'hi' ? 'अनन्या प्रकाश कुलकर्णी-अग्रवाल-सिंघानिया देशमुख-पाटील-राव' : 'अनन्या प्रकाश कुलकर्णी-अग्रवाल-सिंघानिया देशमुख-पाटील-राव'),
  profileType: 'bride',
  dob: '1997-03-14',
  tob: '06:40',
  pob: loc === 'en' ? 'Pune' : loc === 'hi' ? 'प्रयागराज' : 'पुणे',
  heightCm: 163,
  religion: 'Hindu',
  caste: loc === 'en' ? 'Maratha' : 'मराठा',
  motherTongue: loc === 'en' ? 'Marathi' : 'मराठी',
  nativePlace: loc === 'en' ? 'Satara, Maharashtra' : 'सातारा, महाराष्ट्र',
  diet: 'vegetarian',
  complexion: loc === 'en' ? 'Wheatish' : 'गेहुँआ',
  education: [
    { qualification: loc === 'en' ? 'M.Sc. Data Science' : 'एम.एस्सी. (डेटा सायन्स)', institution: loc === 'en' ? 'Pune University' : 'सावित्रीबाई फुले पुणे विद्यापीठ', year: '2020' },
    { qualification: loc === 'en' ? 'B.Sc. Statistics' : 'बी.एस्सी. (सांख्यिकी)', institution: loc === 'en' ? 'Fergusson College' : 'फर्ग्युसन महाविद्यालय', year: '2018' },
    { qualification: 'HSC', institution: loc === 'en' ? 'Abasaheb Garware College' : 'अबासाहेब गरवारे महाविद्यालय', year: '2016' }
  ],
  occupation: loc === 'en' ? 'Senior Data Analyst and Machine Learning Engineer' : 'वरिष्ठ डेटा विश्लेषक आणि मशीन लर्निंग अभियंता',
  employer: loc === 'en' ? 'Healthcare technology and AI startup' : 'आरोग्य तंत्रज्ञान आणि एआय स्टार्टअप',
  workLocation: 'Pune',
  income: loc === 'en' ? '₹25,00,000 per annum' : '₹२५,००,००० प्रति वर्ष',
  showFamily: true,
  fatherName: 'Prakash Kulkarni',
  fatherOccupation: loc === 'en' ? 'Retired bank manager and financial consultant' : 'निवृत्त बँक व्यवस्थापक',
  motherName: 'Smita Kulkarni',
  motherOccupation: loc === 'en' ? 'School teacher and principal' : 'शिक्षिका',
  siblings: [
    { relation: 'brother', name: 'Rohan Kulkarni', note: loc === 'en' ? 'younger, B.Tech final year' : 'धाकटा, बी.टेक. अंतिम वर्ष' },
    { relation: 'sister', name: 'Isha Kulkarni', note: loc === 'en' ? 'elder, MBA graduate' : 'मोठी, एमबीए' },
    { relation: 'brother', name: 'Siddharth Kulkarni', note: loc === 'en' ? 'youngest, medical student' : 'छोटा, वैद्यकीय विद्यार्थी' },
    { relation: 'sister', name: 'Meera Kulkarni', note: loc === 'en' ? 'elder, software engineer' : 'मोठी, सॉफ्टवेअर अभियंता' }
  ],
  familyType: 'nuclear',
  familyNativePlace: 'Satara, Maharashtra',
  showHoroscope: true,
  rashi: 'Mesh',
  nakshatra: 'Ashwini',
  gotra: 'Kashyap',
  gan: 'Deva',
  nadi: 'Madhya',
  charan: '2',
  manglik: 'no',
  about: loc === 'en' ? 'Calm, curious and close to family. Enjoys classical music, weekend treks, reading, cooking, gardening, painting, photography, travelling and learning new languages with friends.' : 'शांत, जिज्ञासु और परिवार से जुड़ी हुई। शास्त्रीय संगीत, सप्ताहांत की ट्रेकिंग, पढ़ना, खाना बनाना, बागवानी, चित्रकला, फोटोग्राफी, यात्रा और नई भाषाएँ सीखना पसंद है।',
  expectations: loc === 'en' ? 'A kind, well-educated and family-oriented partner who values mutual respect, shared goals and a balanced life together in Pune or Mumbai.' : 'एक दयालु, सुशिक्षित और परिवार-उन्मुख जीवनसाथी जो आपसी सम्मान, साझा लक्ष्यों और पुणे या मुंबई में संतुलित जीवन को महत्व दे।',
  contactName: 'Prakash Kulkarni',
  phone: '+91 98000 00010',
  altPhone: '+91 96000 00034',
  email: 'ananya.kulkarni@example.com',
  address: 'Kothrud, Pune, Maharashtra 411029, India'
});

const browser = await chromium.launch();
const page = await browser.newPage();

let over = [];
for (const loc of ['en', 'hi', 'mr']) {
  const id = `kamadeva/max/${loc}`;
  await page.goto(`${origin}/print/debug-max/kamadeva?lang=${loc}&data=${encodeURIComponent(JSON.stringify(base(loc)))}`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30000 });
  await new Promise((r) => setTimeout(r, 2000));
  const heights = await page.evaluate(() => [...document.querySelectorAll('article')].map((a) => a.scrollHeight));
  const worst = Math.max(...heights);
  const delta = worst - A4_H;
  const flag = delta > 2 ? 'OVER' : 'ok  ';
  if (delta > 2) over.push(`${id} (+${delta}px)`);
  console.log(`${flag} ${id.padEnd(22)} ${worst}px`);
}

await browser.close();
if (over.length) {
  console.error(`\n${over.length} max-load case(s) clip: ${over.join(', ')}`);
  process.exit(1);
}
console.log('\nkamadeva max-load fits in all locales.');
