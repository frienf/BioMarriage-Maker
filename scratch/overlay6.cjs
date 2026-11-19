const { chromium } = require('playwright');
const fs = require('fs');
const sharp = require('sharp');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
  await page.goto('http://localhost:3000/print/sample/shri-chakra?lang=en', { waitUntil: 'networkidle', timeout: 120000 });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 60000 });
  await page.screenshot({ path: 'reference/shri-render-794.png' });
  await browser.close();

  // Reference layer with the exact Phase 2 transform: crop art bbox, uniform
  // scale 1502/855 print px, centred on the 1588x2246 canvas.
  const scale = 1502 / 855; // print px per source px
  const art = await sharp('reference/shri-chakra.jpg')
    .extract({ left: 21, top: 23, width: 855, height: 1154 })
    .resize(Math.round(855 * scale), Math.round(1154 * scale), { kernel: 'lanczos3' })
    .toBuffer();
  const x0 = Math.round((1588 - Math.round(855 * scale)) / 2);
  const y0 = Math.round((2246 - Math.round(1154 * scale)) / 2);
  const css = await sharp('reference/shri-chakra.jpg'); // not used
  // compose at half resolution (CSS px): art at (x0/2, y0/2), size art/2
  const artCss = await sharp(art).resize(Math.floor(Math.round(855 * scale) / 2), Math.floor(Math.round(1154 * scale) / 2), { kernel: 'lanczos3' }).toBuffer();
  const refLayer = await sharp({ create: { width: 794, height: 1123, channels: 3, background: { r: 255, g: 255, b: 255 } } })
    .composite([{ input: artCss, left: Math.round(x0 / 2), top: Math.round(y0 / 2) }])
    .png()
    .toBuffer();
  const tmpl = await sharp('reference/shri-render-794.png').ensureAlpha().modulate({ opacity: 0.5 }).toBuffer();
  await sharp(refLayer).composite([{ input: tmpl, left: 0, top: 0 }]).png().toFile('reference/shri-overlay-50pct.png');
  console.log('overlay written', { x0, y0 });
})();
