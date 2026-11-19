import { chromium } from 'playwright';
const origin = process.env.APP_ORIGIN ?? 'http://localhost:3001';
const browser = await chromium.launch();
const page = await browser.newPage();
for (const loc of ['en', 'hi', 'mr']) {
  const data = {
    templateSlug: 'jagannath-soft',
    docLocale: loc,
    fullName: loc === 'en' ? 'Ananya Prakash Kulkarni-Agarwal-Singhania Deshmukh-Patil-Rao-More' : 'अनन्या प्रकाश कुलकर्णी-अग्रवाल-सिंघानिया देशमुख-पाटील-राव-आणखी',
    profileType: 'bride',
    dob: '1997-03-14',
    tob: '06:40',
    education: [{ qualification: 'M.Sc.', institution: 'Pune University', year: '2020' }],
    showFamily: true,
    fatherName: 'Prakash Kulkarni',
    showHoroscope: true
  };
  await page.goto(`${origin}/print/debug-max/jagannath-soft?lang=${loc}&data=${encodeURIComponent(JSON.stringify(data))}`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30000 });
  await new Promise((r) => setTimeout(r, 1000));
  const h = await page.evaluate(() => document.querySelector('article')?.scrollHeight);
  console.log('longname', loc, h + 'px', (h ?? 0) > 1123 ? 'OVER' : 'ok');
}
await browser.close();
process.exit(0);
