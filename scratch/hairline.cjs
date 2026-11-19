const { chromium } = require('playwright');
const sharp = require('sharp');
(async () => {
  // pure green test photo, cover-cropped into the chamfered opening
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="500" height="500"><rect width="500" height="500" fill="#00a651"/></svg>';
  const photo = 'data:image/jpeg;base64,' + (await sharp(Buffer.from(svg)).jpeg({ quality: 80 }).toBuffer()).toString('base64');
  const data = { templateSlug: 'shri-chakra', docLocale: 'en', fullName: 'Ananya Prakash Kulkarni', profileType: 'bride', dob: '1997-03-14', photo: { src: photo, position: '50% 30%' } };
  const url = 'http://localhost:3000/print/debug-max/shri-chakra?lang=en&data=' + encodeURIComponent(JSON.stringify(data));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
  await page.goto(url, { waitUntil: 'networkidle', timeout: 120000 });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 60000 });
  await page.screenshot({ path: 'reference/shri-greenphoto.png' });
  await browser.close();
  // crop the opening zone and upscale 4x
  await sharp('reference/shri-greenphoto.png').extract({ left: 460, top: 240, width: 290, height: 360 }).resize(290 * 4, 360 * 4, { kernel: 'nearest' }).png().toFile('reference/shri-seam-4x.png');
})();
