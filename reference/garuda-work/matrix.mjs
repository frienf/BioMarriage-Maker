// Garuda verification matrix: locales x loads x photo states.
import { chromium } from 'playwright';
import sharp from 'sharp';
import { writeFileSync } from 'node:fs';
const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const A4_H = 1123;
function photoUri(w, h, colour) {
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${colour}"/><circle cx="${w / 2}" cy="${h / 2}" r="${Math.min(w, h) / 4}" fill="#F4E9D8"/></svg>`
  )}`;
}
const portrait = photoUri(600, 900, '#3B6E8F');
const square = photoUri(600, 600, '#8A5A20');
const landscape = photoUri(900, 600, '#7A2A1C');
const maxData = (loc) => ({
  templateSlug: 'garuda', docLocale: loc,
  fullName: loc === 'en' ? 'Ananya Prakash Kulkarni-Agarwal-Singhania Deshmukh-Patil-Rao' : 'अनन्या प्रकाश कुलकर्णी-अग्रवाल-सिंघानिया देशमुख-पाटील-राव',
  profileType: 'bride', dob: '1997-03-14', tob: '06:40',
  pob: loc === 'en' ? 'Pune' : loc === 'hi' ? 'प्रयागराज' : 'पुणे',
  heightCm: 163, religion: 'हिंदू', caste: loc === 'en' ? 'Maratha' : 'मराठा',
  motherTongue: loc === 'en' ? 'Marathi' : loc === 'hi' ? 'हिन्दी' : 'मराठी',
  nativePlace: loc === 'en' ? 'Satara, Maharashtra' : 'सातारा, महाराष्ट्र',
  diet: 'vegetarian', complexion: 'Wheatish',
  education: [
    { qualification: loc === 'en' ? 'M.Sc. Data Science' : 'एम.एस्सी. (डेटा सायन्स)', institution: loc === 'en' ? 'Pune University' : 'सावित्रीबाई फुले पुणे विद्यापीठ', year: '2020' },
    { qualification: loc === 'en' ? 'B.Sc. Statistics' : 'बी.एससी. (सांख्यिकी)', institution: loc === 'en' ? 'Fergusson College' : 'फर्ग्युसन कॉलेज', year: '2018' },
    { qualification: 'HSC', institution: loc === 'en' ? 'Abasaheb Garware College' : 'आबासाहेब गरवारे कॉलेज', year: '2016' }
  ],
  occupation: loc === 'en' ? 'Senior Data Analyst and Machine Learning Engineer' : 'वरिष्ठ डेटा विश्लेषक आणि मशीन लर्निंग अभियांत्रिकी',
  employer: loc === 'en' ? 'Healthcare technology and AI startup' : 'हेल्थकेअर तंत्रज्ञान आणि एआय स्टार्टअप',
  workLocation: loc === 'en' ? 'Pune' : 'पुणे',
  income: loc === 'en' ? '₹25,00,000 per annum' : '₹२५,००,००० प्रतिवर्षी',
  showFamily: true,
  fatherName: 'प्रकाश कुलकर्णी', fatherOccupation: 'निवृत्त बँक व्यवस्थापक आणि आर्थिक सल्लागार',
  motherName: 'स्मिता कुलकर्णी', motherOccupation: 'शिक्षिका आणि मुख्याध्यापिका',
  siblings: [
    { relation: 'brother', name: 'रोहन कुलकर्णी', note: 'धाकटा, बी.टेक. अंतिम वर्ष' },
    { relation: 'sister', name: 'ईशा कुलकर्णी', note: 'थोरली, एमबीए पदवीधर' },
    { relation: 'brother', name: 'सिद्धार्थ कुलकर्णी', note: 'सर्वात धाकटा, वैद्यक विद्यार्थी' },
    { relation: 'sister', name: 'मीरा कुलकर्णी', note: 'थोरली, सॉफ्टवेअर अभियंता' }
  ],
  familyType: 'joint', familyNativePlace: 'सातारा, महाराष्ट्र',
  showHoroscope: true,
  rashi: 'मेष', nakshatra: 'अश्विनी', gotra: 'काश्यप', gan: 'देव', nadi: 'मध्य', charan: '२', manglik: 'no',
  about: loc === 'en' ? 'Calm, curious and close to family. Enjoys classical music, weekend treks, reading, cooking, gardening, painting, photography, travelling and learning new languages with friends.' : 'शांत, जिज्ञासू आणि कुटुंबवत्सल. शास्त्रीय संगीत, वीकेंड ट्रेक, वाचन, पाककला, बागकाम, चित्रकला, छायाचित्रण, प्रवास आणि मित्रमंडळींसह नवीन भाषा शिकणे आवडते.',
  expectations: loc === 'en' ? 'A kind, well-educated and family-oriented partner who values mutual respect, shared goals and a balanced life together in Pune or Mumbai with joy.' : 'परस्परांच्या आदर, सामायिक उद्दिष्टे आणि आनंदासह पुणे किंवा मुंबई येथे संतुलित जीवन मूल्यांकित करणारा दयाळू, सुशिक्षित आणि कुटुंबवत्सल जोडीदार हवा आहे.',
  contactName: 'प्रकाश कुलकर्णी', phone: '+91 98000 00010', altPhone: '+91 96000 00034',
  email: 'ananya.kulkarni@example.com', address: 'कोथरूड, पुणे, महाराष्ट्र 411029'
});
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
const shots = [];
async function shoot(name, url, expectPhoto) {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 120000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  const info = await page.evaluate(() => {
    const a = document.querySelector('article');
    const p = document.querySelector('[data-chitra-photo]')?.getBoundingClientRect() ?? null;
    return { scrollHeight: a?.scrollHeight ?? -1, photo: p ? { x: p.x, y: p.y, w: p.width, h: p.height } : null };
  });
  const flag = info.scrollHeight <= 1123 + 2 ? 'ok' : 'OVER';
  console.log(`${flag} ${name.padEnd(22)} scrollHeight=${info.scrollHeight} photo=${info.photo ? `${Math.round(info.photo.x)},${Math.round(info.photo.y)} ${Math.round(info.photo.w)}x${Math.round(info.photo.h)}` : 'none'}`);
  const png = await page.locator('.print-sheet').first().screenshot();
  await sharp(png).jpeg({ quality: 90 }).toFile(`reference/garuda-work/${name}.jpg`);
  shots.push({ name, ...info });
}
for (const loc of ['en', 'hi', 'mr']) {
  await shoot(`${loc}-sample`, `${origin}/print/sample/garuda?lang=${loc}`, false);
}
for (const loc of ['en', 'hi', 'mr']) {
  await shoot(`${loc}-max`, `${origin}/print/debug-max/garuda?lang=${loc}&data=${encodeURIComponent(JSON.stringify(maxData(loc)))}`, false);
}
for (const [tag, photo] of [['portrait', portrait], ['square', square], ['landscape', landscape]]) {
  const data = { ...maxData('en'), photo: { src: photo, position: '50% 30%' } };
  await shoot(`en-max-${tag}`, `${origin}/print/debug-max/garuda?lang=en&data=${encodeURIComponent(JSON.stringify(data))}`, true);
}
await shoot('mr-max-portrait', `${origin}/print/debug-max/garuda?lang=mr&data=${encodeURIComponent(JSON.stringify({ ...maxData('mr'), photo: { src: portrait, position: '50% 30%' } }))}`, true);
await shoot('hi-max-portrait', `${origin}/print/debug-max/garuda?lang=hi&data=${encodeURIComponent(JSON.stringify({ ...maxData('hi'), photo: { src: portrait, position: '50% 30%' } }))}`, true);
writeFileSync('reference/garuda-work/matrix.json', JSON.stringify(shots, null, 2));
await browser.close();
console.log('matrix done');
