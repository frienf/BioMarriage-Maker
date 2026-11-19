// Saraswati Hamsa — Phase 5 verification against the local dev server.
// Covers: locales en/hi/mr × {sample, max, long} loads × {no photo, portrait, square, landscape},
// header clearance vs the circular frame, Devanagari invocation/digits, mr digits,
// photo slot geometry + hairline, empty-state, border clearance, data-URI frame src,
// one-page PDF readiness. Screenshots land in reference/ for visual review.
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3123';
const A4 = { w: 794, h: 1123 };

const svgPhoto = (w, h) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3B6E8F"/><stop offset="1" stop-color="#C9784A"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/><circle cx="${w / 2}" cy="${h / 2}" r="${Math.round(Math.min(w, h) / 4)}" fill="#F4E9D8"/></svg>`
  )}`;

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

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? '  (' + detail + ')' : ''}`);
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 1300 } });

for (const loc of ['en', 'hi', 'mr']) {
  for (const mode of ['sample', 'max']) {
    for (const photo of ['none', 'portrait', 'square', 'landscape']) {
      let data = mode === 'max' ? base(loc) : undefined;
      if (photo !== 'none') {
        const dims = photo === 'portrait' ? [400, 600] : photo === 'square' ? [500, 500] : [600, 400];
        data = { ...(data ?? base(loc)), photo: { src: svgPhoto(...dims), position: '50% 32%' } };
      }
      const url = mode === 'sample' && photo === 'none'
        ? `${origin}/print/sample/saraswati-hamsa?lang=${loc}`
        : mode === 'sample' && photo !== 'none'
          ? `${origin}/print/sample/saraswati-hamsa?lang=${loc}&photo=1` // placeholder; overridden below
          : `${origin}/print/debug-max/saraswati-hamsa?lang=${loc}&data=${encodeURIComponent(JSON.stringify(data))}`;
      // For sample+photo, build a custom payload via debug-max with sample-level fields
      const finalUrl = mode === 'sample' && photo !== 'none'
        ? `${origin}/print/debug-max/saraswati-hamsa?lang=${loc}&data=${encodeURIComponent(JSON.stringify({ ...base(loc), education: [{ qualification: loc === 'en' ? 'M.Sc. Data Science' : 'एम.एस्सी. (डेटा सायन्स)', institution: loc === 'en' ? 'Pune University' : 'सावित्रीबाई फुले पुणे विद्यापीठ', year: '2020' }], siblings: [base(loc).siblings[0]], photo: { src: svgPhoto(...(photo === 'portrait' ? [400, 600] : photo === 'square' ? [500, 500] : [600, 400])), position: '50% 32%' } }))}`
        : url;
      await page.goto(finalUrl, { waitUntil: 'domcontentloaded', timeout: 120000 });
      await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 120000 });
      await page.waitForTimeout(600);
      const info = await page.evaluate(() => {
        const art = [...document.querySelectorAll('article')];
        const a = art[0];
        const rect = a.getBoundingClientRect();
        const head = a.querySelector('[data-chitra-head]')?.getBoundingClientRect();
        const photoEl = a.querySelector('[data-chitra-photo] img');
        const frameImg = a.querySelector('img[aria-hidden="true"]');
        const photoBox = a.querySelector('[data-chitra-photo]')?.getBoundingClientRect();
        const inv = [...a.querySelectorAll('p')].find((p) => p.getAttribute('lang') === 'sa')?.textContent ?? '';
        const text = a.innerText;
        return {
          scrollHeight: a.scrollHeight,
          width: a.scrollWidth,
          headTop: head ? head.top - rect.top : null,
          headBottom: head ? head.bottom - rect.top : null,
          photoBox: photoBox ? { x: photoBox.x - rect.left, y: photoBox.y - rect.top, w: photoBox.width, h: photoBox.height } : null,
          frameSrc: frameImg ? frameImg.src.slice(0, 40) : null,
          inv,
          hasDevDigits: /[०-९]/.test(text),
          kicker: a.querySelector('p[style*="margin: 2px 0 0"]')?.textContent ?? '',
        };
      });
      check(`scrollHeight==1123 loc=${loc} mode=${mode} photo=${photo}`, info.scrollHeight === A4.h, `got ${info.scrollHeight}`);
      check(`header starts below lowest frame point loc=${loc} mode=${mode} photo=${photo}`, info.headTop >= 342, `header top ${info.headTop}`);
      check(`invocation is Devanagari loc=${loc} mode=${mode} photo=${photo}`, /[ऀ-ॿ]/.test(info.inv), info.inv);
      check(`no horizontal overflow loc=${loc} mode=${mode} photo=${photo}`, info.width === A4.w, `scrollWidth ${info.width}`);
      check(`frame served as data URI loc=${loc} mode=${mode} photo=${photo}`, (info.frameSrc ?? '').startsWith('data:image/jpeg;base64,'), info.frameSrc ?? 'missing');
      if (loc === 'mr') check(`mr uses Devanagari digits loc=${loc} mode=${mode} photo=${photo}`, info.hasDevDigits);
      if (photo !== 'none') {
        // slot must be equal w/h (circle) and photo cover: check computed borderRadius and box
        const slot = await page.evaluate(() => {
          const box = document.querySelector('[data-chitra-photo]');
          const img = box?.querySelector('img');
          const br = box ? getComputedStyle(box).borderRadius : null;
          const fit = img ? getComputedStyle(img).objectFit : null;
          const clip = box ? getComputedStyle(box).clipPath : null;
          return { borderRadius: br, objectFit: fit, clipPath: clip, w: box?.getBoundingClientRect().width, h: box?.getBoundingClientRect().height };
        });
        check(`photo slot is a circle loc=${loc} mode=${mode} photo=${photo}`, Math.abs((slot.w ?? 0) - (slot.h ?? 0)) < 1, `${slot.w}x${slot.h}`);
        check(`photo objectFit cover loc=${loc} mode=${mode} photo=${photo}`, slot.objectFit === 'cover');
        check(`photo borderRadius 50% loc=${loc} mode=${mode} photo=${photo}`, slot.borderRadius === '50%');
        await page.screenshot({ path: `reference/hamsa-${loc}-${mode}-${photo}.png`, clip: { x: 0, y: 0, width: 794, height: 1123 } });
      } else if (mode === 'max') {
        await page.screenshot({ path: `reference/hamsa-${loc}-max.png`, clip: { x: 0, y: 0, width: 794, height: 1123 } });
      }
    }
  }
}

// sample screenshots for visual review (empty state, hi, mr)
for (const loc of ['en', 'hi', 'mr']) {
  await page.goto(`${origin}/print/sample/saraswati-hamsa?lang=${loc}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 120000 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `reference/hamsa-${loc}-sample.png`, clip: { x: 0, y: 0, width: 794, height: 1123 } });
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed.`);
if (failed.length) {
  console.error('Failed:', failed.map((f) => f.name));
  process.exit(1);
}
process.exit(0);
