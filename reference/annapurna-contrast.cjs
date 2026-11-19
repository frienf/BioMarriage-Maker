/**
 * Measures contrast per accent/ink text run against the real background.
 *
 * Two renders are taken: the page as printed, and the same page with every
 * text colour forced transparent. The second gives the untouched background
 * (paper, kalasha watermark, tint bands) so the ratio is computed against what
 * a reader actually sees behind the glyphs — not against glyph antialiasing,
 * which is what a single-render "darkest pixel in the box" gets wrong.
 *
 *   node reference/annapurna-contrast.cjs [slug] [lang]
 */
const { chromium } = require('playwright');
const sharp = require('sharp');

const ORIGIN = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const slug = process.argv[2] ?? 'annapurna';
const lang = process.argv[3] ?? 'en';

const lum = (r, g, b) => {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 900, height: 1200 }, deviceScaleFactor: 2 });
    const url = `${ORIGIN}/print/sample/${slug}?lang=${lang}`;
    await page.goto(url, { waitUntil: 'networkidle', timeout: 60_000 });
    await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30_000 });

    const runs = await page.evaluate(() => {
      const out = [];
      for (const el of document.querySelectorAll('h1, h2, p, span, li, dd, dt, td, th, div')) {
        if (el.children.length) continue;                 // leaf text nodes only
        const t = el.textContent?.trim();
        if (!t) continue;
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        if (r.width < 4 || r.height < 4) continue;
        out.push({ tag: el.tagName, text: t.slice(0, 34), color: cs.color, x: r.x, y: r.y, w: r.width, h: r.height });
      }
      return out;
    });

    const inkShot = await page.screenshot();
    await page.addStyleTag({ content: '* { color: transparent !important; }' });
    await page.waitForTimeout(250);
    const bgShot = await page.screenshot();

    const load = async (buf) => sharp(buf).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const a = await load(inkShot);
    const b = await load(bgShot);
    const W = a.info.width, C = a.info.channels;
    const bgAt = (x, y) => { const i = (y * W + x) * C; return [b.data[i], b.data[i + 1], b.data[i + 2]]; };
    const fgAt = (x, y) => { const i = (y * W + x) * C; return [a.data[i], a.data[i + 1], a.data[i + 2]]; };
    const parse = (c) => c.match(/\d+/g).slice(0, 3).map(Number);

    const rows = [];
    for (const run of runs) {
      const [tr, tg, tb] = parse(run.color);
      const tl = lum(tr, tg, tb);
      const x0 = Math.max(0, Math.round(run.x * 2)), y0 = Math.max(0, Math.round(run.y * 2));
      const x1 = Math.min(W, Math.round((run.x + run.w) * 2)), y1 = Math.min(a.info.height, Math.round((run.y + run.h) * 2));
      let worst = Infinity, worstAt = null, glyph = 0;
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const [fr, fg, fb] = fgAt(x, y);
          // A glyph pixel: differs from the transparent-render background here.
          const [br, bg2, bb] = bgAt(x, y);
          if (Math.abs(fr - br) + Math.abs(fg - bg2) + Math.abs(fb - bb) < 60) continue;
          glyph++;
          const cr = ratio(tl, lum(br, bg2, bb));
          if (cr < worst) { worst = cr; worstAt = [br, bg2, bb]; }
        }
      }
      if (!glyph) continue;
      rows.push({ kind: run.color === 'rgb(43, 33, 22)' ? 'ink' : 'accent', cr: worst, run, worstAt, glyph });
    }

    const fmt = (r) => `${r.kind.padEnd(6)} ${r.cr.toFixed(2).padStart(5)}:1  ${r.run.tag.padEnd(4)} ` +
      `${JSON.stringify(r.run.text).padEnd(38)} bg rgb(${r.worstAt.join(',')}) glyphs=${r.glyph}`;

    rows.sort((x, y) => x.cr - y.cr);
    console.log(`\n${slug}/${lang} — worst background behind each text run (two-render method)\n`);
    for (const r of rows) console.log(fmt(r));

    for (const kind of ['accent', 'ink']) {
      const m = rows.filter((r) => r.kind === kind);
      if (!m.length) continue;
      const w = m[0];
      const floor = kind === 'accent' ? 4.5 : 7;
      console.log(`\nworst ${kind}: ${w.cr.toFixed(2)}:1 vs floor ${floor} -> ${w.cr >= floor ? 'PASS' : 'FAIL'}  (${w.run.text})`);
    }
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(e); process.exitCode = 1; });
