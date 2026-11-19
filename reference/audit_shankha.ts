import { chromium } from 'playwright';
import sharp from 'sharp';
import { maxData } from './max-data.ts';
import type { DocLocale } from '../src/lib/biodata.ts';

const origin = 'http://localhost:3000';
const frame = await sharp('reference/shankha-frame-794.jpg').removeAlpha().raw().toBuffer({ resolveWithObject: true });
const fw = frame.info.width;
const fh = frame.info.height;

function lum(r: number, g: number, b: number) {
  const f = (v: number) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function contrast(a: [number, number, number], b: [number, number, number]) {
  const la = lum(...a), lb = lum(...b);
  const hi = Math.max(la, lb), lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}
const hex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const INK = hex('#2B2116');
const ACCENT = hex('#5E3F10');

const browser = await chromium.launch();
for (const loc of ['en', 'hi', 'mr'] as DocLocale[]) {
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1 });
  const data = maxData(loc);
  const url = `${origin}/print/debug-max/shankha-mandala?data=${encodeURIComponent(JSON.stringify(data))}`;
  const res = await page.goto(url, { waitUntil: 'networkidle' });
  if (!res?.ok()) throw new Error(`${url} -> ${res?.status()}`);
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 20000 });
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: 'nextjs-portal{display:none!important}' });
  await page.waitForTimeout(300);

  const rects = await page.evaluate(() => {
    const article = document.querySelector('article')!;
    const base = article.getBoundingClientRect();
    const out: Array<{ text: string; left: number; top: number; right: number; bottom: number; color: string }> = [];
    const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const t = (node.textContent ?? '').trim();
      if (!t) continue;
      const el = node.parentElement!;
      const color = getComputedStyle(el).color;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const r of range.getClientRects()) {
        if (r.width < 1 || r.height < 1) continue;
        out.push({ text: t, left: r.left - base.left, top: r.top - base.top, right: r.right - base.left, bottom: r.bottom - base.top, color });
      }
    }
    return out;
  });

  let minInk = Infinity, minAccent = Infinity;
  let inkWorst = '', accentWorst = '';
  let darkest: [number, number, number] = [255, 255, 255];
  let outOfBox: string[] = [];
  for (const r of rects) {
    if (r.left < 97.5 || r.right > 695.5 || r.top < 338.5 || r.bottom > 990.5) {
      outOfBox.push(`${r.text.slice(0, 18)} @ ${r.left.toFixed(1)},${r.top.toFixed(1)}..${r.right.toFixed(1)},${r.bottom.toFixed(1)}`);
    }
    const x0 = Math.max(0, Math.floor(r.left));
    const x1 = Math.min(fw - 1, Math.ceil(r.right));
    const y0 = Math.max(0, Math.floor(r.top));
    const y1 = Math.min(fh - 1, Math.ceil(r.bottom));
    let worst: [number, number, number] = [255, 255, 255];
    let worstL = 1e9;
    for (let y = y0; y <= y1; y += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const i = (y * fw + x) * 3;
        const c: [number, number, number] = [frame.data[i], frame.data[i + 1], frame.data[i + 2]];
        const l = lum(...c);
        if (l < worstL) { worstL = l; worst = c; }
      }
    }
    const isAccent = r.color.includes('94, 63, 16');
    const ratio = contrast(isAccent ? ACCENT : INK, worst);
    if (isAccent) {
      if (ratio < minAccent) { minAccent = ratio; accentWorst = `${r.text.slice(0, 30)} @ ${r.left.toFixed(0)},${r.top.toFixed(0)} bg=${worst.join(',')}`; }
    } else {
      if (ratio < minInk) { minInk = ratio; inkWorst = `${r.text.slice(0, 30)} @ ${r.left.toFixed(0)},${r.top.toFixed(0)} bg=${worst.join(',')}`; }
    }
    if (worstL < lum(...darkest)) darkest = worst;
  }
  console.log(`${loc}: ${rects.length} line rects; ink min ${minInk.toFixed(2)}:1 (${inkWorst}); accent min ${minAccent.toFixed(2)}:1 (${accentWorst}); darkest bg ${darkest.join(',')}`);
  if (outOfBox.length) console.log(`  OUT OF BOX: ${outOfBox.join(' | ')}`);
  const shot = await page.locator('.print-sheet').first().screenshot();
  await sharp(shot).jpeg({ quality: 92 }).toFile(`reference/shankha-max-audit-${loc}.jpg`);
  await sharp(shot).greyscale().jpeg({ quality: 92 }).toFile(`reference/shankha-max-audit-${loc}-grey.jpg`);
  await page.close();
}
await browser.close();
