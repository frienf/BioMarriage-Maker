/** Measure whether the gallery portrait renders beyond its immediate holder. */
import { chromium } from 'playwright';
import { mkdtemp, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { TEMPLATES } from '../src/templates/catalog.ts';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const only = process.argv.find((arg) => arg.startsWith('--slug='))?.slice(7);
const root = path.join(process.env.LOCALAPPDATA ?? process.cwd(), 'Temp', 'opencode');
const output = await mkdtemp(path.join(root, 'holder-audit-'));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1000, height: 1300 } });
const rows: Array<Record<string, unknown>> = [];

try {
  for (const template of TEMPLATES.filter((t) => !only || t.slug === only)) {
    const response = await page.goto(`${origin}/print/sample/${template.slug}?lang=${template.docLocales[0]}&galleryPhoto=1`, { waitUntil: 'networkidle', timeout: 30000 });
    if (!response?.ok()) throw new Error(`${template.slug}: HTTP ${response?.status() ?? 'none'}`);
    await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 20000 });
    const result = await page.evaluate(() => ([...document.querySelectorAll('article')].map((article, index) => {
      const articleRect = article.getBoundingClientRect();
      const photos = [...article.querySelectorAll('img')].filter((img) => img.getAttribute('src')?.includes('/samples/gallery-portrait.jpg'));
      const overshoots = photos.map((img) => {
        const rect = img.getBoundingClientRect();
        const holder = img.closest('figure, [data-chitra-photo]') ?? img.parentElement;
        const holderRect = holder?.getBoundingClientRect();
        if (!holderRect) return { holderRect: null, imageRect: rect, overshoot: null };
        const overshoot = {
          left: Math.max(0, holderRect.left - rect.left),
          top: Math.max(0, holderRect.top - rect.top),
          right: Math.max(0, rect.right - holderRect.right),
          bottom: Math.max(0, rect.bottom - holderRect.bottom)
        };
        return {
          holderRect: { left: Math.round((holderRect.left - articleRect.left) * 10) / 10, top: Math.round((holderRect.top - articleRect.top) * 10) / 10, width: Math.round(holderRect.width * 10) / 10, height: Math.round(holderRect.height * 10) / 10 },
          imageRect: { left: Math.round((rect.left - articleRect.left) * 10) / 10, top: Math.round((rect.top - articleRect.top) * 10) / 10, width: Math.round(rect.width * 10) / 10, height: Math.round(rect.height * 10) / 10 },
          overshoot
        };
      });
        return { page: index + 1, article: { width: Math.round(articleRect.width), height: Math.round(articleRect.height), scrollHeight: article.scrollHeight }, photos: overshoots };
      })),);
    rows.push({ slug: template.slug, locale: template.docLocales[0], result });
  }
} finally {
  await browser.close();
  await writeFile(path.join(output, 'holder-measurements.json'), JSON.stringify(rows, null, 2));
  console.log(output);
}
