/** Inspect actual sample pages with the public gallery portrait. */
import { chromium } from 'playwright';
import { mkdtemp, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { TEMPLATES } from '../src/templates/catalog.ts';

const root = process.env.OPENCODE_TMP ?? path.join(process.env.LOCALAPPDATA ?? process.cwd(), 'Temp', 'opencode');
const output = await mkdtemp(path.join(root, 'gallery-photo-audit-'));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1000, height: 1300 }, deviceScaleFactor: 1 });
const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const only = process.argv.find((arg) => arg.startsWith('--slug='))?.slice(7);
type PageMetrics = { width: number; height: number; scrollHeight: number; photoCount: number; photoLoaded: boolean; brokenImages: string[]; collisions: string[]; artworkCollisions: string[]; outside: string[] };
const results: Array<{ slug: string; locale: string; pages: PageMetrics[]; error?: string }> = [];

try {
  for (const template of TEMPLATES.filter((t) => !only || t.slug === only)) {
    for (const locale of template.docLocales) {
      try {
        const response = await page.goto(`${origin}/print/sample/${template.slug}?lang=${locale}&galleryPhoto=1`, { waitUntil: 'networkidle', timeout: 30000 });
        if (!response?.ok()) throw new Error(`HTTP ${response?.status() ?? 'no response'}`);
        await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 20000 });
        const artworkZones: Record<string, Array<{ left: number; top: number; right: number; bottom: number }>> = {
          't2-green-lotus': [{ left: 300, top: 50, right: 485, bottom: 285 }],
          't4-stone-arch': [{ left: 80, top: 70, right: 460, bottom: 365 }]
        };
        const pages = await page.evaluate((zones) => [...document.querySelectorAll('article')].map((article) => {
          const box = article.getBoundingClientRect();
          const photos = [...article.querySelectorAll('img')].filter((img) => img.getAttribute('src')?.includes('/samples/gallery-portrait.jpg'));
          const texts: Array<{ text: string; rect: DOMRect }> = [];
          const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT);
          while (walker.nextNode()) {
            const node = walker.currentNode;
            const text = node.textContent?.trim();
            if (!text || !node.parentElement || node.parentElement.closest('[aria-hidden="true"]')) continue;
            const range = document.createRange();
            range.selectNodeContents(node);
            for (const rect of range.getClientRects()) if (rect.width && rect.height) texts.push({ text, rect });
          }
          const collisions = photos.flatMap((photo) => {
            const p = photo.getBoundingClientRect();
            return texts.filter(({ rect }) => Math.min(rect.right, p.right) - Math.max(rect.left, p.left) > 2 && Math.min(rect.bottom, p.bottom) - Math.max(rect.top, p.top) > 2)
              .map(({ text }) => text.slice(0, 70));
          });
          const outside = texts.filter(({ rect }) => rect.left < box.left - 1 || rect.right > box.right + 1 || rect.top < box.top - 1 || rect.bottom > box.bottom + 1).map(({ text }) => text.slice(0, 70));
          const artworkCollisions = texts.filter(({ rect }) => zones.some((zone) => Math.min(rect.right, box.left + zone.right) - Math.max(rect.left, box.left + zone.left) > 2 && Math.min(rect.bottom, box.top + zone.bottom) - Math.max(rect.top, box.top + zone.top) > 2)).map(({ text }) => text.slice(0, 70));
          const brokenImages = [...article.querySelectorAll('img')].filter((img) => !img.complete || !img.naturalWidth).map((img) => img.getAttribute('src')?.slice(0, 120) ?? 'missing source');
          return { width: Math.round(box.width), height: Math.round(box.height), scrollHeight: article.scrollHeight,
            photoCount: photos.length, photoLoaded: photos.every((p) => p.complete && p.naturalWidth > 0), brokenImages, collisions: [...new Set(collisions)], artworkCollisions: [...new Set(artworkCollisions)], outside: [...new Set(outside)] };
        }), artworkZones[template.slug] ?? []);
        if (locale === template.docLocales[0]) await page.screenshot({ path: path.join(output, `${template.slug}.png`), fullPage: true });
        results.push({ slug: template.slug, locale, pages });
        console.log(`checked ${template.slug}/${locale}`);
      } catch (error) {
        results.push({ slug: template.slug, locale, pages: [], error: error instanceof Error ? error.message : String(error) });
        console.error(`failed ${template.slug}/${locale}`);
      }
    }
  }
} finally {
  await browser.close();
  await writeFile(path.join(output, 'measurements.json'), JSON.stringify(results, null, 2));
  const failures = results.filter((r) => r.error || !r.pages.some((p) => p.photoCount > 0) || r.pages.some((p) => !p.photoLoaded || p.brokenImages.length || p.scrollHeight > 1125 || p.collisions.length || p.artworkCollisions.length || p.outside.length));
  console.log(`${results.length} template-language checks; ${failures.length} need review.`);
  if (failures.length) process.exitCode = 1;
  console.log(`Results: ${output}`);
}
