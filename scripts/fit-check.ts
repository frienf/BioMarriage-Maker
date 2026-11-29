/**
 * Measures every template against A4 with a fully filled sample biodata.
 *
 * A template that overflows here will clip a real family's details, so this is
 * a build-time check of the design, not a style preference.
 */
import { chromium } from 'playwright';
import { TEMPLATES, templateBySlug } from '../src/templates/catalog.ts';
import { REFERENCE_CHART_KINDS } from '../src/lib/kundli/charts/types.ts';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const A4_H = 1123;

const browser = await chromium.launch();
const page = await browser.newPage();
const over: string[] = [];
const legacySlugs = ['t2-green-lotus', 't3-murugan-vel'];
const catalogue = [
  ...TEMPLATES,
  ...legacySlugs.map((slug) => templateBySlug(slug)).filter((def): def is NonNullable<typeof def> => def !== undefined)
];

async function checkKundli(slug: string, lang: string, chart: string, width: number, height: number, media: 'print' | 'screen') {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ media });
  const variant = chart === 'dasha' ? 'dasha' : 'north';
  await page.goto(`${origin}/print/sample-kundli/${variant}?lang=${lang}&theme=${slug}&chart=${chart}`, {
    waitUntil: 'domcontentloaded',
    timeout: 30_000
  });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached' });
  const result = await page.evaluate(({ dasha, print }) => {
    const article = document.querySelector<HTMLElement>('article');
    const sheet = document.querySelector<HTMLElement>('.print-sheet');
    const shell = article?.querySelector<HTMLElement>('[data-chart-shell]');
    const body = article?.querySelector<HTMLElement>('[data-chart-body]');
    const detail = article?.querySelector<HTMLElement>('[data-chart-detail]');
    const footer = article?.querySelector<HTMLElement>('[data-chart-footer]');
    const timeline = article?.querySelector<HTMLElement>('[data-chart-timeline]');
    const svg = article?.querySelector<SVGElement>('svg[role="img"]');
    const table = article?.querySelector<HTMLElement>('table');
    const rect = (node: Element | null | undefined) => node?.getBoundingClientRect();
    const inside = (child: DOMRect | undefined, parent: DOMRect | undefined) =>
      Boolean(child && parent) && child!.left >= parent!.left - 1 && child!.right <= parent!.right + 1 &&
      child!.top >= parent!.top - 1 && child!.bottom <= parent!.bottom + 1;
    const regions = [shell, body, detail, footer, timeline].filter((node): node is HTMLElement => Boolean(node));
    const overflow = regions.some((node) => node.scrollWidth > node.clientWidth + 1 || node.scrollHeight > node.clientHeight + 2);
    const localized = [...article?.querySelectorAll<HTMLElement>('[data-person-name], [data-birth-line], td, th, [data-chart-footer]') ?? []];
    const clipping = localized.some((node) => {
      const style = getComputedStyle(node);
      return (['hidden', 'clip', 'scroll', 'auto'].includes(style.overflowX) && node.scrollWidth > node.clientWidth + 1) ||
        (['hidden', 'clip', 'scroll', 'auto'].includes(style.overflowY) && node.scrollHeight > node.clientHeight + 2);
    });
    const bodyRect = rect(body);
    const tableRect = rect(table);
    const tableParent = detail && detail.clientHeight > 0 ? detail : body;
    const footerRect = rect(footer);
    const sheetRect = rect(sheet);
    return {
      height: article?.scrollHeight ?? Infinity,
      bounds: inside(rect(article), sheetRect) && inside(bodyRect, rect(shell)) && inside(footerRect, sheetRect),
      svg: !svg || inside(rect(svg), bodyRect),
      table: !table || inside(tableRect, rect(tableParent)),
      artwork: article?.dataset.chartFrame !== 'artwork' || inside(bodyRect, rect(shell)),
      overflow,
      clipping,
      dashaResponsive: !dasha || print || Boolean(timeline &&
        getComputedStyle(timeline).gridTemplateColumns.split(' ').length === 1 &&
        [...timeline.querySelectorAll(':scope > li')].every((item) => getComputedStyle(item).display === 'grid')),
      dashaPrint: !dasha || !print || Boolean(timeline &&
        getComputedStyle(timeline).gridTemplateColumns.split(' ').length === 5 &&
        [...timeline.querySelectorAll(':scope > li')].every((item) => getComputedStyle(item).display !== 'grid')),
      print: !print || matchMedia('print').matches
    };
  }, { dasha: chart === 'dasha', print: media === 'print' });
  if (result.height > A4_H || !result.bounds || !result.svg || !result.table || !result.artwork || result.overflow || result.clipping || !result.dashaResponsive || !result.dashaPrint || !result.print) {
    over.push(`${slug}/${lang}/${chart}: ${JSON.stringify(result)}`);
  }
}

// Every language, not just the first: Devanagari sets taller than English.
for (const tpl of catalogue) {
  for (const lang of tpl.docLocales) {
    for (const suffix of ['', '&kundli=stellium']) {
      const id = `${tpl.slug}/${lang}${suffix ? '+kundli' : ''}`;
      await page.goto(`${origin}/print/sample/${tpl.slug}?lang=${lang}${suffix}`, { waitUntil: 'domcontentloaded', timeout: 30_000 });
      await page.waitForSelector('[data-print-ready="true"]', { state: 'attached' });
      const heights = await page.evaluate(() => [...document.querySelectorAll('article')].map((a) => a.scrollHeight));
      const worst = Math.max(...heights);
      const delta = worst - A4_H;
      const flag = delta > 2 ? 'OVER' : 'ok  ';
      if (delta > 2) over.push(`${id} (+${delta}px)`);
      console.log(`${flag} ${id.padEnd(34)} ${worst}px`);
    }
  }
  const proofLocale = tpl.docLocales[0];
  for (const chart of REFERENCE_CHART_KINDS) {
    await checkKundli(tpl.slug, proofLocale, chart, 794, 1123, 'print');
  }
  await checkKundli(tpl.slug, proofLocale, 'dasha', 445, 630, 'screen');
}

await browser.close();
if (over.length) {
  console.error(`\n${over.length} layout checks failed: ${over.join(', ')}`);
  process.exit(1);
}
console.log(`\nEvery template and ${REFERENCE_CHART_KINDS.length}-chart print matrix fit (${catalogue.length * REFERENCE_CHART_KINDS.length} chart cases).`);
process.exit(0);
