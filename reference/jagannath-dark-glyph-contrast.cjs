const fs = require('node:fs');
const { chromium } = require('playwright');
const sharp = require('sharp');

// Two-render pixel-diff contrast: glyph pixels are where render A (text
// visible) differs from render B (text transparent); background is render B.
function lumRgb(r, g, b) {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 900, height: 1400 }, deviceScaleFactor: 2 });
    for (const locale of ['en', 'hi', 'mr']) {
      const url = `${process.env.APP_ORIGIN ?? 'http://localhost:3000'}/print/sample/jagannath-dark?lang=${locale}`;
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.waitForSelector('[data-print-ready="true"]', { state: 'attached' });
      const html = fs.readFileSync(`reference/jagannath-dark-max-${locale}.html`, 'utf8');
      await page.evaluate((content) => { document.querySelector('article').outerHTML = content; }, html);
      await page.evaluate(() => document.fonts.ready);
      const box = await (await page.$('article')).boundingBox();
      const shotA = await page.screenshot({ clip: box });
      // fg colour per element (computed style), keyed by box position
      const kinds = await page.evaluate(() => {
        const out = [];
        const art = document.querySelector('article').getBoundingClientRect();
        document.querySelectorAll('article header p, article header h1, article h2, article [data-chitra-value], article dl span:first-child').forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.width < 3 || r.height < 3) return;
          out.push({
            x: r.x - art.x, y: r.y - art.y, w: r.width, h: r.height,
            color: getComputedStyle(el).color,
            kind: el.closest('header') ? 'head' : (el.tagName === 'H2' || el.tagName === 'H1' ? 'heading' : 'value-or-label'),
            text: el.textContent.slice(0, 24)
          });
        });
        return out;
      });
      await page.evaluate(() => {
        const s = document.createElement('style');
        s.textContent = 'article, article * { color: rgba(0,0,0,0) !important; }';
        document.head.appendChild(s);
      });
      const shotB = await page.screenshot({ clip: box });
      const meta = await sharp(shotA).metadata();
      const ch = meta.channels ?? 3;
      const dA = await sharp(shotA).raw().toBuffer();
      const dB = await sharp(shotB).raw().toBuffer();
      const W = meta.width, H = meta.height;
      const stats = new Map();
      for (const b of kinds) {
        const bx = Math.round(b.x * 2), by = Math.round(b.y * 2), bw = Math.round(b.w * 2), bh = Math.round(b.h * 2);
        const m = /rgb\((\d+), (\d+), (\d+)\)/.exec(b.color);
        if (!m) continue;
        const fgL = lumRgb(+m[1], +m[2], +m[3]);
        let min = Infinity, worstBg = null, glyphPx = 0;
        for (let y = by; y <= by + bh; y++) {
          for (let x = bx; x <= bx + bw; x++) {
            const i = (y * W + x) * ch;
            if (i + 2 >= dA.length) break;
            // glyph pixel if A differs from B materially (stroke + antialiasing)
            if (Math.abs(dA[i] - dB[i]) + Math.abs(dA[i + 1] - dB[i + 1]) + Math.abs(dA[i + 2] - dB[i + 2]) < 40) continue;
            glyphPx++;
            const bl = lumRgb(dB[i], dB[i + 1], dB[i + 2]);
            const ratio = (Math.max(fgL, bl) + 0.05) / (Math.min(fgL, bl) + 0.05);
            if (ratio < min) { min = ratio; worstBg = [dB[i], dB[i + 1], dB[i + 2]]; }
          }
        }
        if (glyphPx > 0) stats.set(b.text, { min, kind: b.kind, worstBg, glyphPx, fg: [ +m[1], +m[2], +m[3] ] });
      }
      const rows = [...stats.entries()].sort((a, b) => a[1].min - b[1].min);
      console.log(`\n=== ${locale}: ${rows.length} text stems, worst 8 ===`);
      for (const [text, s] of rows.slice(0, 8)) {
        console.log(s.min.toFixed(2), s.kind, JSON.stringify(text), 'fg', s.fg.join(','), 'bg', s.worstBg.join(','), `(${s.glyphPx}px)`);
      }
      const worstOverall = rows[0]?.[1].min ?? Infinity;
      console.log(`worst glyph contrast: ${worstOverall.toFixed(2)} (floor: 4.5)`);
      if (worstOverall < 4.5) process.exitCode = 1;
    }
  } finally {
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
