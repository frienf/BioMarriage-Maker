const { chromium } = require('playwright');
const ORIGIN = process.env.APP_ORIGIN ?? 'http://localhost:3000';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1360, height: 1200 } });
  try {
    await page.goto(`${ORIGIN}/en/templates/kumkum`, { waitUntil: 'networkidle', timeout: 60_000 });
    await page.waitForTimeout(1500);
    const info = await page.evaluate(() => {
      const cf = document.querySelector('.crossfade');
      const kids = cf ? [...cf.children] : [];
      return {
        childCount: kids.length,
        kids: kids.map((k) => ({ tag: k.tagName, cls: k.className, aria: k.getAttribute('aria-hidden'), op: getComputedStyle(k).opacity.slice(0, 4), h: k.getBoundingClientRect().height })),
        btns: document.querySelectorAll('button[aria-pressed]').length,
        legend: (document.querySelector('legend')?.textContent ?? '').slice(0, 60)
      };
    });
    console.log(JSON.stringify(info, null, 2));
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(e); process.exitCode = 1; });
