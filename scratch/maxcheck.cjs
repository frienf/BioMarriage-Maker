// Phase 5 matrix: render shri-chakra at en/hi/mr x {sample, max-load, long-name} x {no photo, photo p/s/l}
// and report article.scrollHeight (must be <= 1123) plus screenshots.
const { chromium } = require('playwright');
const sharp = require('sharp');
(async () => {
  const base = {
    templateSlug: 'shri-chakra',
    profileType: 'bride',
    dob: '1997-03-14',
    tob: '06:40',
    heightCm: 162,
    diet: 'vegetarian',
    education: [
      { qualification: 'M.Sc. Data Science', institution: 'Pune University', year: '2020' },
      { qualification: 'B.Sc. Statistics', institution: 'Fergusson College', year: '2018' },
      { qualification: 'HSC', institution: 'New English School', year: '2014' }
    ],
    occupation: 'Senior Data Analyst',
    employer: 'Healthcare technology',
    workLocation: 'Pune',
    income: '18 LPA',
    showFamily: true,
    fatherName: 'Prakash Kulkarni',
    fatherOccupation: 'Retired bank manager',
    motherName: 'Smita Kulkarni',
    motherOccupation: 'School teacher',
    siblings: [
      { relation: 'brother', name: 'Rohan', note: 'younger, B.Tech final year' },
      { relation: 'sister', name: 'Sneha', note: 'married last year' },
      { relation: 'brother', name: 'Aditya', note: 'working in Bengaluru' },
      { relation: 'sister', name: 'Priya', note: 'in college, Pune' }
    ],
    familyType: 'nuclear',
    showHoroscope: true,
    rashi: 'Mesh',
    nakshatra: 'Ashwini',
    gotra: 'Kashyap',
    manglik: 'no',
    gan: 'Devagan',
    nadi: 'Aadipata',
    charan: '3',
    about: 'Calm, curious and close to family. Classical music, weekend treks and a steady routine keep me grounded.',
    expectations: 'A kind, well-educated partner who values family and conversation. Pune or Mumbai preferred; open to relocating within Maharashtra for the right match.',
    contactName: 'Prakash Kulkarni',
    phone: '+91 98000 00010',
    altPhone: '+91 98100 00020',
    email: 'anjali@example.com',
    address: '14, Lotus Crescent, Sahakar Nagar, Pune - 411009'
  };
  const en = { ...base, docLocale: 'en', fullName: 'Anjali Shastri Krishnamurthy Venkatraman Nagarajan Chandrasekhar', pob: 'Pune', religion: 'Hindu', caste: 'Brahmin', motherTongue: 'Marathi', nativePlace: 'Satara, Maharashtra', complexion: 'Fair', familyNativePlace: 'Satara, Maharashtra' };
  const hi = { ...base, docLocale: 'hi', fullName: 'अनाया शास्त्री कृष्णमूर्ति वेंकटरमण नागराजन चन्द्रशेखर', pob: 'पुणे', religion: 'हिंदू', caste: 'ब्राह्मण', motherTongue: 'मराठी', nativePlace: 'सतारा, महाराष्ट्र', complexion: 'गोरी', familyNativePlace: 'सतारा, महाराष्ट्र', education: [
    { qualification: 'एम.एससी. डेटा साइंस', institution: 'पुणे विश्वविद्यालय', year: '2020' },
    { qualification: 'बी.एससी. सांख्यिकी', institution: 'फर्ग्यूसन कॉलेज', year: '2018' },
    { qualification: 'एच.एस.सी.', institution: 'न्यू इंग्लिश स्कूल', year: '2014' }],
    about: 'शांत, जिज्ञासु और परिवार से जुड़ी हुई। शास्त्रीय संगीत, सप्ताहांत ट्रेकिंग और एक नियमित दिनचर्या मुझे संतुलित रखती है।',
    expectations: 'एक दयालु, अच्छी शिक्षा वाले जीवनसाथी जो परिवार और बातचीत को महत्व देते हों। पुणे या मुंबई को प्राथमिकता; सही साथी के लिए महाराष्ट्र में कहीं भी जाने को तैयार।',
    fatherName: 'प्रकाश कुलकर्णी', fatherOccupation: 'सेवानिवृत्त बैंक प्रबंधक', motherName: 'स्मिता कुलकर्णी', motherOccupation: 'स्कूल शिक्षिका',
    siblings: [
      { relation: 'brother', name: 'रोहन', note: 'छोटा, बी.टेक अंतिम वर्ष' },
      { relation: 'sister', name: 'स्नेहा', note: 'पिछले वर्ष विवाह हुआ' },
      { relation: 'brother', name: 'आदित्य', note: 'बेंगलुरु में कार्यरत' },
      { relation: 'sister', name: 'प्रिया', note: 'पुणे में कॉलेज में' }
    ] };
  const mr = { ...base, docLocale: 'mr', fullName: 'अनाया शास्त्री कृष्णमूर्ति वेंकटरमण नागराजन चंद्रशेखर', pob: 'पुणे', religion: 'हिंदू', caste: 'ब्राह्मण', motherTongue: 'मराठी', nativePlace: 'सातारा, महाराष्ट्र', complexion: 'गोरी', familyNativePlace: 'सातारा, महाराष्ट्र', education: [
    { qualification: 'एम.एस्सी. डेटा सायन्स', institution: 'पुणे विद्यापीठ', year: '2020' },
    { qualification: 'बी.एस्सी. सांख्यिकी', institution: 'फर्ग्युसन कॉलेज', year: '2018' },
    { qualification: 'एच.एस.सी.', institution: 'न्यू इंग्लिश स्कूल', year: '2014' }],
    about: 'शांत, जिज्ञासू आणि कुटुंबाशी जोडलेली. शास्त्रीय संगीत, वीकेंड ट्रेकिंग आणि एक नियमित दिनचर्या मला संतुलित ठेवते.',
    expectations: 'एक दयाळू, चांगले शिक्षण असलेले जीवनसाथी जे कुटुंब व संवादाला महत्त्व देतात. पुणे किंवा मुंबईला प्राधान्य; योग्य साथीसाठी महाराष्ट्रात कुठेही जाण्यास तयार.',
    fatherName: 'प्रकाश कुलकर्णी', fatherOccupation: 'निवृत्त बँक व्यवस्थापक', motherName: 'स्मिता कुलकर्णी', motherOccupation: 'शाळेची शिक्षिका',
    siblings: [
      { relation: 'brother', name: 'रोहन', note: 'धाकटा, बी.टेक शेवटचे वर्ष' },
      { relation: 'sister', name: 'स्नेहा', note: 'मागील वर्षी लग्न झाले' },
      { relation: 'brother', name: 'आदित्य', note: 'बेंगळुरूमध्ये कार्यरत' },
      { relation: 'sister', name: 'प्रिया', note: 'पुण्यात कॉलेजमध्ये' }
    ] };

  // three aspect-ratio test photos (abstract face-ish art), pre-sized to keep URLs short
  const photoP = 'data:image/jpeg;base64,' + require('fs').readFileSync('scratch/test-photo-p.jpg').toString('base64');
  const photoS = 'data:image/jpeg;base64,' + require('fs').readFileSync('scratch/test-photo-s.jpg').toString('base64');
  const photoL = 'data:image/jpeg;base64,' + require('fs').readFileSync('scratch/test-photo-l.jpg').toString('base64');

  const browser = await chromium.launch();
  const page = await browser.newPage();
  const results = [];
  const run = async (label, locale, data, screenshot) => {
    const url = `http://localhost:3000/print/debug-max/shri-chakra?lang=${locale}&data=${encodeURIComponent(JSON.stringify(data))}`;
    console.log(`  → ${label} url len ${url.length}`);
    await page.goto(url, { waitUntil: 'networkidle', timeout: 120000 });
    await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 60000 });
    const heights = await page.evaluate(() => [...document.querySelectorAll('article')].map((a) => a.scrollHeight));
    const worst = Math.max(...heights);
    if (screenshot) await page.screenshot({ path: screenshot, fullPage: true });
    results.push([label, locale, worst]);
    console.log(`${label.padEnd(26)} ${locale}  scrollHeight=${worst}${worst > 1123 ? '  OVERFLOW +' + (worst - 1123) : '  OK'}`);
  };
  for (const [loc, data] of [['en', en], ['hi', hi], ['mr', mr]]) {
    await run('max-load no-photo', loc, data, `reference/shri-max-${loc}.png`);
    for (const [aspect, photo] of [['portrait', photoP], ['square', photoS], ['landscape', photoL]]) {
      await run(`max photo-${aspect}`, loc, { ...data, photo: { src: photo, position: '50% 30%' } }, `reference/shri-max-${loc}-${aspect}.png`);
    }
    // 60+ char fullName is already in the max data; check the smallest load too
  }
  const smallName = { ...en, fullName: 'Ananya', education: [{ qualification: 'B.Sc.', institution: '', year: '' }], siblings: [], showFamily: false, showHoroscope: true, about: '', expectations: '', address: '', phone: '', email: '', altPhone: '', income: '', employer: '', familyNativePlace: '', familyType: '', rashi: '', nakshatra: '', gotra: '', gan: '', nadi: '', charan: '', complexion: '', caste: '', children: undefined };
  await run('minimal load', 'en', smallName, null);
  await browser.close();
  const over = results.filter((r) => r[2] > 1123);
  console.log(over.length ? `\n${over.length} OVERFLOW(S)` : '\nAll renders fit 1123px');
  process.exit(over.length ? 1 : 0);
})();
