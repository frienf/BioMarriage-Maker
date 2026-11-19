// Saraswati Hamsa fit + max-load check (en/hi/mr) against the local dev server.
import { chromium } from 'playwright';
const origin = process.env.APP_ORIGIN ?? 'http://localhost:3123';
const A4_H = 1123;
const base = (loc) => ({
  templateSlug: 'saraswati-hamsa',
  docLocale: loc,
  fullName: loc === 'en' ? 'Ananya Prakash Kulkarni-Agarwal-Singhania Deshmukh-Patil-Rao' : 'अनन्या प्रकाश कुलकर्णी-अग्रवाल-सिंघानिया देशमुख-पाटील-राव',
  profileType: 'bride',
  dob: '1997-03-14',
  tob: '06:40',
  pob: loc === 'en' ? 'Pune' : loc === 'hi' ? 'प्रयागराज' : 'पुणे',
  heightCm: 163,
  religion: 'हिंदू',
  caste: loc === 'en' ? 'Maratha' : 'मराठा',
  motherTongue: loc === 'en' ? 'Marathi' : loc === 'hi' ? 'हिन्दी' : 'मराठी',
  nativePlace: loc === 'en' ? 'Satara, Maharashtra' : loc === 'hi' ? 'जौनपुर, उत्तर प्रदेश' : 'सातारा, महाराष्ट्र',
  diet: 'vegetarian',
  complexion: loc === 'en' ? 'Wheatish' : 'गहुँवरा',
  education: [
    { qualification: loc === 'en' ? 'M.Sc. Data Science' : 'एम.एस्सी. (डेटा सायन्स)', institution: loc === 'en' ? 'Pune University' : 'सावित्रीबाई फुले पुणे विद्यापीठ', year: '2020' },
    { qualification: loc === 'en' ? 'B.Sc. Statistics' : 'बी.एस्सी. (सांख्यिकी)', institution: loc === 'en' ? 'Fergusson College' : 'फर्ग्युसन कॉलेज', year: '2018' },
    { qualification: 'HSC', institution: loc === 'en' ? 'Abasaheb Garware College' : 'आबासाहेब गरवारे कॉलेज', year: '2016' }
  ],
  occupation: loc === 'en' ? 'Senior Data Analyst and Machine Learning Engineer' : 'वरिष्ठ डेटा विश्लेषक आणि मशीन लर्निंग अभियांत्रिकी',
  employer: loc === 'en' ? 'Healthcare technology and AI startup' : 'हेल्थकेअर तंत्रज्ञान आणि एआय स्टार्टअप',
  workLocation: loc === 'en' ? 'Pune' : 'पुणे',
  income: loc === 'en' ? '₹25,00,000 per annum' : '₹२५,००,००० प्रतिवर्षी',
  showFamily: true,
  fatherName: loc === 'en' ? 'Prakash Kulkarni' : 'प्रकाश कुलकर्णी',
  fatherOccupation: loc === 'en' ? 'Retired bank manager and financial consultant' : 'निवृत्त बँक व्यवस्थापक आणि आर्थिक सल्लागार',
  motherName: loc === 'en' ? 'Smita Kulkarni' : 'स्मिता कुलकर्णी',
  motherOccupation: loc === 'en' ? 'School teacher and principal' : 'शिक्षिका आणि मुख्याध्यापिका',
  siblings: [
    { relation: 'brother', name: loc === 'en' ? 'Rohan Kulkarni' : 'रोहन कुलकर्णी', note: loc === 'en' ? 'younger, B.Tech final year' : 'धाकटा, बी.टेक. अंतिम वर्ष' },
    { relation: 'sister', name: loc === 'en' ? 'Isha Kulkarni' : 'ईशा कुलकर्णी', note: loc === 'en' ? 'elder, MBA graduate' : 'थोरली, एमबीए पदवीधर' },
    { relation: 'brother', name: loc === 'en' ? 'Siddharth Kulkarni' : 'सिद्धार्थ कुलकर्णी', note: loc === 'en' ? 'youngest, medical student' : 'सर्वात धाकटा, वैद्यक विद्यार्थी' },
    { relation: 'sister', name: loc === 'en' ? 'Meera Kulkarni' : 'मीरा कुलकर्णी', note: loc === 'en' ? 'elder, software engineer' : 'थोरली, सॉफ्टवेअर अभियंता' }
  ],
  familyType: 'joint',
  familyNativePlace: loc === 'en' ? 'Satara, Maharashtra' : 'सातारा, महाराष्ट्र',
  showHoroscope: true,
  rashi: loc === 'en' ? 'Mesh' : 'मेष',
  nakshatra: loc === 'en' ? 'Ashwini' : 'अश्विनी',
  gotra: loc === 'en' ? 'Kashyap' : 'काश्यप',
  gan: loc === 'en' ? 'Deva' : 'देव',
  nadi: loc === 'en' ? 'Madhya' : 'मध्य',
  charan: '२',
  manglik: 'no',
  about: loc === 'en' ? 'Calm, curious and close to family. Enjoys classical music, weekend treks, reading, cooking, gardening, painting, photography, travelling and learning new languages with friends.' : 'शांत, जिज्ञासू आणि कुटुंबवत्सल. शास्त्रीय संगीत, वीकेंड ट्रेक, वाचन, पाककला, बागकाम, चित्रकला, छायाचित्रण, प्रवास आणि मित्रमंडळींसह नवीन भाषा शिकणे आवडते.',
  expectations: loc === 'en' ? 'A kind, well-educated and family-oriented partner who values mutual respect, shared goals and a balanced life together in Pune or Mumbai with joy.' : 'परस्परांच्या आदर, सामायिक उद्दिष्टे आणि आनंदासह पुणे किंवा मुंबई येथे संतुलित जीवन मूल्यांकित करणारा दयाळू, सुशिक्षित आणि कुटुंबवत्सल जोडीदार हवा आहे.',
  contactName: loc === 'en' ? 'Prakash Kulkarni' : 'प्रकाश कुलकर्णी',
  phone: '+91 98000 00010',
  altPhone: '+91 96000 00034',
  email: 'ananya.kulkarni@example.com',
  address: loc === 'en' ? 'Kothrud, Pune, Maharashtra 411029, India' : 'कोथरूड, पुणे, महाराष्ट्र 411029, भारत'
});

const longName = (loc) => ({ ...base(loc), fullName: loc === 'en' ? 'Ananya Prakash Kulkarni Deshmukh Ravindra Shridhar Kulkarni-Deshmukh-Patil-Rao' : 'अनन्या प्रकाश कुलकर्णी देशमुख रवींद्र श्रीधर कुलकर्णी-देशमुख-पाटील-राव' });

const browser = await chromium.launch();
const page = await browser.newPage();
const over = [];
for (const mode of ['sample', 'max', 'long']) {
  for (const loc of ['en', 'hi', 'mr']) {
    const data = mode === 'max' ? base(loc) : mode === 'long' ? longName(loc) : undefined;
    const url = mode === 'sample'
      ? `${origin}/print/sample/saraswati-hamsa?lang=${loc}`
      : `${origin}/print/debug-max/saraswati-hamsa?lang=${loc}&data=${encodeURIComponent(JSON.stringify(data))}`;
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 120000 });
    await new Promise((r) => setTimeout(r, 1200));
    const heights = await page.evaluate(() => [...document.querySelectorAll('article')].map((a) => a.scrollHeight));
    const worst = Math.max(...heights);
    const delta = worst - A4_H;
    const flag = delta > 2 ? 'OVER' : 'ok  ';
    if (delta > 2) over.push(`saraswati-hamsa/${mode}/${loc} (+${delta}px)`);
    console.log(`${flag} ${mode.padEnd(6)} ${loc}  ${worst}px  (delta ${delta})`);
    // check the invocation renders and digits in mr
    const inv = await page.evaluate(() => {
      const el = [...document.querySelectorAll('p')].find((p) => p.getAttribute('lang') === 'sa');
      return el ? el.textContent : null;
    });
    console.log(`      invocation: ${inv}`);
  }
}
await browser.close();
if (over.length) { console.error(`\n${over.length} case(s) clip: ${over.join(', ')}`); process.exit(1); }
console.log('\nsaraswati-hamsa fits A4 in sample, max load and the long name.');
process.exit(0);
