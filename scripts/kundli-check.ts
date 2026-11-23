import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import { TEMPLATES } from '../src/templates/catalog.ts';
import { pageThemeFor } from '../src/templates/kundli/page-theme.ts';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const outDir = path.resolve('proofs/kundli');
const variants = ['north', 'south', 'stellium'] as const;
const locales = ['en', 'hi', 'mr'] as const;
const themes = ['kumkum', 'ganesh-mangal', TEMPLATES.find((template) => template.layout === 'chitra')?.slug ?? 't1-lakshmi-elephants'] as const;
const artworkThemes = TEMPLATES
  .filter((template) => pageThemeFor(template).frame.kind === 'artwork')
  .map((template) => template.slug);
const cases = [
  ...themes.flatMap((theme) => variants.flatMap((variant) => locales.map((lang) => ({ theme, variant, lang })))),
  ...artworkThemes.map((theme, index) => ({ theme, variant: variants[index % variants.length], lang: 'en' as const })),
  ...['t2-green-lotus', 't3-murugan-vel', 't4-stone-arch'].flatMap((theme) =>
    locales.filter((lang) => lang !== 'en').map((lang) => ({ theme, variant: 'stellium' as const, lang }))
  )
].filter((item, index, all) =>
  all.findIndex((other) => other.theme === item.theme && other.variant === item.variant && other.lang === item.lang) === index
);
const failures: string[] = [];

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();

for (const { theme, variant, lang } of cases) {
      const id = `${theme}.${variant}.${lang}`;
      const response = await page.goto(`${origin}/print/sample-kundli/${variant}?lang=${lang}&theme=${theme}`, {
        waitUntil: 'domcontentloaded',
      timeout: 30_000
    });
    if (!response?.ok()) {
      failures.push(`${id}: route returned ${response?.status() ?? 'no response'}`);
      continue;
    }
    await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 15_000 });
      const result = await page.evaluate((locale) => {
       const article = document.querySelector('article');
       const sheet = document.querySelector<HTMLElement>('.print-sheet');
       const sheetRect = sheet?.getBoundingClientRect();
       const svg = article?.querySelector('svg[role="img"]');
      const labels = [...document.querySelectorAll<SVGTextElement>('[data-label]')];
      const cells = [...document.querySelectorAll<SVGGElement>('[data-cell]')];
      const inBounds = labels.every((label) => {
        const cell = label.closest<SVGGElement>('[data-cell]');
        const raw = cell?.dataset.box?.split(',').map(Number);
        if (!raw || raw.length !== 4) return false;
        const [x, y, w, h] = raw;
        const fontPx = Number(label.getAttribute('font-size') ?? 0);
        const labelWidth = [...(label.textContent ?? '')].length * 0.9 * fontPx;
        const labelX = Number(label.getAttribute('x') ?? NaN);
        const labelY = Number(label.getAttribute('y') ?? NaN);
        return labelX - labelWidth / 2 >= x - 1 &&
          labelX + labelWidth / 2 <= x + w + 1 &&
          labelY - fontPx >= y - 1 &&
          labelY <= y + h + 1;
      });
      const boxes = cells.map((cell) => {
        const raw = cell.dataset.box?.split(',').map(Number) ?? [];
        return raw.length === 4 ? { x: raw[0], y: raw[1], w: raw[2], h: raw[3] } : null;
      }).filter((box): box is { x: number; y: number; w: number; h: number } => box !== null);
      const overlaps = boxes.some((a, i) => boxes.slice(i + 1).some((b) =>
        a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
      ));
       const normalHeight = article?.scrollHeight ?? Infinity;
      const cellLabels = cells.map((cell) => [...cell.querySelectorAll<SVGTextElement>('[data-label]')].map((label) => label.textContent ?? ''));
       const person = article?.querySelector<HTMLElement>('[data-person-name]');
       const birth = article?.querySelector<HTMLElement>('[data-birth-line]');
       const longText = locale === 'hi'
         ? 'यह परिवार, शिक्षा, स्वभाव और अपेक्षाओं के बारे में विस्तृत विवरण है।'
         : locale === 'mr'
           ? 'हा परिवार, शिक्षण, स्वभाव आणि अपेक्षांबद्दलचा विस्तृत परिचय आहे.'
           : 'This is a long localized description covering family, education, nature and expectations.';
       if (person) person.textContent = longText;
       if (birth) birth.textContent = longText;
       const firstCell = article?.querySelector<HTMLElement>('tbody td');
       if (firstCell) firstCell.textContent = longText;
       const contentSelectors = [
         ['header', '[data-reference-header]'],
         ['body', '[data-chart-body]'],
         ['detail', '[data-chart-detail]'],
         ['footer', '[data-chart-footer]']
       ] as const;
       const contentNodes = contentSelectors
         .map(([, selector]) => document.querySelector<HTMLElement>(selector))
         .filter((node): node is HTMLElement => node !== null);
       const contentBounds = contentNodes.map((node, index) => {
         const rect = node.getBoundingClientRect();
         return { name: contentSelectors[index][0], top: rect.top, right: rect.right, bottom: rect.bottom, left: rect.left };
       });
       const inA4 = Boolean(sheetRect) && contentNodes.length === 4 && contentBounds.every((rect) =>
         rect.top >= sheetRect!.top - 1 &&
         rect.left >= sheetRect!.left - 1 &&
         rect.right <= sheetRect!.right + 1 &&
         rect.bottom <= sheetRect!.bottom + 1
       );
       const articleRect = article?.getBoundingClientRect();
       return {
         height: normalHeight,
        longHeight: article?.scrollHeight ?? Infinity,
        lang: article?.getAttribute('lang') ?? '',
        devotionalChrome: Boolean(article?.querySelector('[data-devotional-instance]')),
         inBounds,
         chartFit: article?.dataset.chartFit ?? '',
         articleWithinA4: Boolean(articleRect) &&
           articleRect!.width <= (sheetRect?.width ?? 0) + 1 &&
           articleRect!.height <= (sheetRect?.height ?? 0) + 1 &&
           (article?.scrollWidth ?? Infinity) <= (article?.clientWidth ?? 0) + 1 &&
           (article?.scrollHeight ?? Infinity) <= (article?.clientHeight ?? 0) + 1,
        overlaps,
        aria: svg?.getAttribute('aria-label') ?? '',
        forbidden: document.querySelectorAll('pattern,linearGradient,radialGradient,filter,mask,image').length,
        rows: document.querySelectorAll('table tbody tr').length,
        labels: labels.map((label) => label.textContent ?? ''),
         cellLabels,
         inA4,
         contentBounds
       };
     }, lang);

       if (result.height > 1125) failures.push(`${id}: article height ${result.height}`);
       if (result.longHeight > 1125) failures.push(`${id}: long-text article height ${result.longHeight}`);
       if (!result.inA4) failures.push(`${id}: rendered content/footer bounds exceed A4: ${JSON.stringify(result.contentBounds)}`);
       if (result.chartFit !== 'fit') failures.push(`${id}: arithmetic chart fit marker is ${result.chartFit || 'missing'}`);
       if (!result.articleWithinA4) failures.push(`${id}: rendered article scroll bounds exceed A4`);
      if (result.lang !== lang) failures.push(`${id}: article lang is ${result.lang || 'missing'}`);
      if (!result.inBounds) failures.push(`${id}: label outside its cell`);
      if (result.overlaps) failures.push(`${id}: label boxes overlap`);
      if (!result.aria) failures.push(`${id}: chart has no accessible name`);
      if (result.forbidden) failures.push(`${id}: forbidden SVG elements: ${result.forbidden}`);
      if (result.rows !== 9) failures.push(`${id}: expected 9 table rows, got ${result.rows}`);
      if (theme === 'ganesh-mangal' && !result.devotionalChrome) failures.push(`${id}: devotional chrome is missing`);
      if (theme !== 'ganesh-mangal' && result.devotionalChrome) failures.push(`${id}: unexpected devotional chrome`);
      const stelliumAbbreviations = lang === 'en' ? ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve'] : ['सू', 'चं', 'मं', 'बु', 'गु', 'शु'];
      if (variant === 'stellium') {
        if (!result.cellLabels.some((cellLabels) => stelliumAbbreviations.every((abbr) => cellLabels.some((label) => label.includes(abbr))))) {
          failures.push(`${id}: stellium labels are not in one cell`);
        }
        if (result.labels.some((label) => label.includes('+'))) failures.push(`${id}: stellium labels were collapsed`);
      }

       if (process.env.KUNDLI_SCREENSHOTS === '1') {
         await page.screenshot({ path: path.join(outDir, `${id}.png`), fullPage: true });
       }
       console.log(`${failures.some((failure) => failure.startsWith(`${id}:`)) ? 'FAIL' : 'ok  '} ${id}`);
}

await browser.close();
if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log(`Kundli checks passed (${cases.length} rendered cases).`);
