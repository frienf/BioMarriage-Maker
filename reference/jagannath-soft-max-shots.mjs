import { chromium } from 'playwright';
const origin = process.env.APP_ORIGIN ?? 'http://localhost:3001';
const base = (loc) => ({
  templateSlug: 'jagannath-soft',
  docLocale: loc,
  fullName: loc === 'en' ? 'Ananya Prakash Kulkarni-Agarwal-Singhania Deshmukh-Patil-Rao' : 'अनन्या प्रकाश कुलकर्णी-अग्रवाल-सिंघानिया देशमुख-पाटील-राव',
  profileType: 'bride',
  dob: '1997-03-14', tob: '06:40', pob: loc === 'en' ? 'Pune' : 'पुणे', heightCm: 163, religion: 'Hindu',
  education: [
    { qualification: 'M.Sc. Data Science', institution: 'Pune University', year: '2020' },
    { qualification: 'B.Sc. Statistics', institution: 'Fergusson College', year: '2018' },
    { qualification: 'HSC', institution: 'Abasaheb Garware College', year: '2016' }
  ],
  occupation: 'Senior Data Analyst and Machine Learning Engineer', employer: 'Healthcare technology and AI startup',
  workLocation: 'Pune', income: '₹25,00,000 per annum', showFamily: true,
  fatherName: 'Prakash Kulkarni', fatherOccupation: 'Retired bank manager and financial consultant',
  motherName: 'Smita Kulkarni', motherOccupation: 'School teacher and principal',
  siblings: [
    { relation: 'brother', name: 'Rohan Kulkarni', note: 'younger, B.Tech final year' },
    { relation: 'sister', name: 'Isha Kulkarni', note: 'elder, MBA graduate' },
    { relation: 'brother', name: 'Siddharth Kulkarni', note: 'youngest, medical student' },
    { relation: 'sister', name: 'Meera Kulkarni', note: 'elder, software engineer' }
  ],
  familyType: 'nuclear', familyNativePlace: 'Satara, Maharashtra', showHoroscope: true,
  rashi: 'Mesh', nakshatra: 'Ashwini', gotra: 'Kashyap', gan: 'Deva', nadi: 'Madhya', charan: '2', manglik: 'no',
  about: 'Calm, curious and close to family. Enjoys classical music, weekend treks, reading, cooking, gardening, painting, photography, travelling and learning new languages with friends.',
  expectations: 'A kind, well-educated and family-oriented partner who values mutual respect, shared goals and a balanced life together in Pune or Mumbai with joy.',
  contactName: 'Prakash Kulkarni', phone: '+91 98000 00010', altPhone: '+91 96000 00034',
  email: 'ananya.kulkarni@example.com', address: 'Kothrud, Pune, Maharashtra 411029, India'
});
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
for (const loc of ['en', 'hi', 'mr']) {
  await page.goto(`${origin}/print/debug-max/jagannath-soft?lang=${loc}&data=${encodeURIComponent(JSON.stringify(base(loc)))}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30000 });
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 600));
  await page.screenshot({ path: `reference/jagannath-soft-max-${loc}.png` });
  console.log(loc);
}
await browser.close();
console.log('done');
