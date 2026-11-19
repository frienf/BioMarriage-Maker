const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const photo = 'data:image/jpeg;base64,' + fs.readFileSync('scratch/test-photo-p.jpg').toString('base64');
  const hi = { templateSlug: 'shri-chakra', docLocale: 'hi', fullName: 'अनाया शास्त्री कृष्णमूर्ति वेंकटरमण नागराजन चन्द्रशेखर', profileType: 'bride', dob: '1997-03-14', tob: '06:40', pob: 'पुणे', heightCm: 162, religion: 'हिंदू', diet: 'vegetarian', occupation: 'सीनियर डेटा एनालिस्ट', phone: '+91 98000 00010', photo: { src: photo, position: '50% 30%' } };
  const url = 'http://localhost:3000/print/debug-max/shri-chakra?lang=hi&data=' + encodeURIComponent(JSON.stringify(hi));
  console.log('url len', url.length);
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(url, { waitUntil: 'networkidle', timeout: 180000 });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 90000 });
  const h = await page.evaluate(() => [...document.querySelectorAll('article')].map((a) => a.scrollHeight));
  console.log('hi photo scrollHeight', h);
  await browser.close();
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
