// Kamadeva render at A4 — overlay with slot outline drawn
const { chromium } = require('playwright');
const sharp = require('sharp');
const fs = require('fs');

(async () => {
  const origin = 'http://localhost:3000';
  const data = fs.readFileSync('reference/kamadeva-max-en.json', 'utf8');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 900, height: 1200 }, deviceScaleFactor: 2 });
  await page.goto(`${origin}/print/debug-max/kamadeva?lang=en&data=${encodeURIComponent(data)}`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30000 });
  await new Promise(r => setTimeout(r, 1500));
  await page.evaluate(() => { document.querySelectorAll('nextjs-portal, [data-nextjs-dev-badge]').forEach(e => e.remove()); });
  const r = await page.evaluate(() => {
    const a = document.querySelector('article');
    const rect = a.getBoundingClientRect();
    return { x: Math.round(rect.x), y: Math.round(rect.y), w: Math.round(rect.width), h: Math.round(rect.height) };
  });
  await page.screenshot({ path: 'tmp/kamadeva/render-scale2.png', clip: { x: r.x, y: r.y, width: r.w, height: r.h } });
  const meta = await sharp('tmp/kamadeva/render-scale2.png').metadata();
  console.log('crop size was', meta.width, meta.height);
  await browser.close();

  const slotSvg = `<svg width="794" height="1123" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="#FF00AA" stroke-width="3"><path d="M 550 88 L 550 239 L 564 253 L 748 253 L 762 239 L 762 88 L 748 74 L 564 74 Z" stroke="#FF00AA"/><path d="M 553 440 L 553 255 L 555 253 L 560 248 L 570 240 L 743 240 L 758 255 L 758 440 L 743 456 L 570 456 L 553 440 Z" stroke="#00FFAA"/></g>
<g fill="#FF00AA" font-size="16" font-family="monospace"><text x="550" y="66">slot</text></g></svg>`;
  const frameWithSlot = await sharp('assets/frames/kamadeva.jpg').resize(794, 1123)
    .composite([{ input: Buffer.from(slotSvg) }]).png().toBuffer();
  // zoomed top-right at 1.5x
  await sharp(frameWithSlot).extract({ left: 430, top: 50, width: 364, height: 460 }).resize(546, 690).png().toFile('tmp/kamadeva/slot-outline-zoom.png');
  await sharp(frameWithSlot).resize(595, 842).png().toFile('tmp/kamadeva/slot-outline.png');
  // fine-zoom: 3x the full opening area (MARBLE-gap bottom-right is out of frame at x>=780)
  await sharp(frameWithSlot).extract({ left: 500, top: 60, width: 294, height: 420 }).resize(882, 1260).png().toFile('tmp/kamadeva/slot-outline-zoom3x.png');
  // fine-zoom2: 3x zoom anchored at the opening bottom (green path bottom edge check)
  await sharp(frameWithSlot).extract({ left: 500, top: 240, width: 294, height: 260 }).resize(882, 780).png().toFile('tmp/kamadeva/slot-outline-zoom3x-bottom.png');
  // fine-zoom3: 4x zoom right at the frame's gold bottom (the green outline's bottom-edge check)
  await sharp(frameWithSlot).extract({ left: 540, top: 230, width: 220, height: 170 }).resize(880, 680).png().toFile('tmp/kamadeva/slot-outline-zoom4x-gold.png');
  // fine-zoom4: 4x zoom ON the frame gold bottom edge
  await sharp(frameWithSlot).extract({ left: 560, top: 240, width: 180, height: 120 }).resize(720, 480).png().toFile('tmp/kamadeva/slot-outline-zoom4x-gold2.png');

  const ff = await sharp('assets/frames/kamadeva.jpg').resize(794, 1123).toBuffer();
  const rr = await sharp('tmp/kamadeva/render-scale2.png').resize(794, 1123).toBuffer();
  const [rRaw, fRaw] = await Promise.all([
    sharp(rr).raw().toBuffer({ resolveWithObject: true }),
    sharp(ff).raw().toBuffer({ resolveWithObject: true })
  ]);
  const out = Buffer.alloc(rRaw.data.length);
  for (let i = 0; i < rRaw.data.length; i++) out[i] = Math.round((rRaw.data[i] + fRaw.data[i]) / 2);
  await sharp(out, { raw: rRaw.info }).resize(595, 842).png().toFile('tmp/kamadeva/overlay-50.png');
  console.log('overlay-50 + slot-outline saved');
})().catch(e => { console.error(e); process.exit(1); });
