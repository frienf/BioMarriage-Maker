import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import { REFERENCE_CHART_KINDS } from '../src/lib/kundli/charts/types.ts';
import { TEMPLATES } from '../src/templates/catalog.ts';

if (process.argv.includes('--help')) {
  console.log('Usage: APP_ORIGIN=http://localhost:3000 npm run kundli:template-audit');
  process.exit(0);
}

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const outDir = path.resolve('proofs/kundli');
const viewports = [
  { name: 'print', width: 794, height: 1123, media: 'print' as const },
  { name: 'editor', width: 445, height: 630, media: 'screen' as const }
];

type AuditResult = {
  template: string;
  locale: string;
  chart: string;
  viewport: string;
  route: string;
  ok: boolean;
  failure?: string;
  metrics?: Record<string, unknown>;
};

const browser = await chromium.launch();
let page = await browser.newPage();
const results: AuditResult[] = [];
let runtimeErrors: string[] = [];
const attachRuntimeErrorListeners = (candidate: typeof page) => {
  candidate.on('pageerror', (error) => runtimeErrors.push(`pageerror: ${error.message}`));
  candidate.on('console', (message) => {
    if (message.type() === 'error') runtimeErrors.push(`console: ${message.text()}`);
  });
};
attachRuntimeErrorListeners(page);

for (const template of TEMPLATES) {
  for (const locale of template.docLocales) {
    for (const chart of REFERENCE_CHART_KINDS) {
      for (const viewport of viewports) {
        const variant = chart === 'dasha' ? 'dasha' : 'north';
        const route = `${origin}/print/sample-kundli/${variant}?lang=${locale}&theme=${template.slug}&chart=${chart}`;
        const result: AuditResult = { template: template.slug, locale, chart, viewport: viewport.name, route, ok: false };
        try {
          runtimeErrors = [];
          await page.setViewportSize({ width: viewport.width, height: viewport.height });
          await page.emulateMedia({ media: viewport.media });
          const response = await page.goto(route, { waitUntil: 'domcontentloaded', timeout: 30_000 });
          if (!response?.ok()) throw new Error(`HTTP ${response?.status() ?? 'no response'}`);
           await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 60_000 });
          const metrics = await page.evaluate(() => {
            const measureRect = (node: Element | null | undefined) => {
              if (!node) return null;
              const value = node.getBoundingClientRect();
              return { top: value.top, right: value.right, bottom: value.bottom, left: value.left, width: value.width, height: value.height };
            };
            const article = document.querySelector<HTMLElement>('article');
            const sheet = document.querySelector<HTMLElement>('.print-sheet');
            const shell = article?.querySelector<HTMLElement>('[data-chart-shell]');
            const body = article?.querySelector<HTMLElement>('[data-chart-body]');
            const detail = article?.querySelector<HTMLElement>('[data-chart-detail]');
            const footer = article?.querySelector<HTMLElement>('[data-chart-footer]');
            const svg = article?.querySelector<SVGElement>('svg[role="img"]');
            const table = article?.querySelector<HTMLTableElement>('table');
            const artworks = [...(article?.querySelectorAll<HTMLElement>('[data-chart-artwork]') ?? [])];
            const bounds = (child: DOMRect | null, parent: DOMRect | null) =>
              Boolean(child && parent) && child!.top >= parent!.top - 1 && child!.left >= parent!.left - 1 &&
              child!.right <= parent!.right + 1 && child!.bottom <= parent!.bottom + 1;
            const shellRect = shell?.getBoundingClientRect() ?? null;
            const detailRect = detail?.getBoundingClientRect() ?? null;
            const bodyRect = body?.getBoundingClientRect() ?? null;
            const footerRect = footer?.getBoundingClientRect() ?? null;
            const articleRect = article?.getBoundingClientRect() ?? null;
            const artworkRects = artworks.map((node) => node.getBoundingClientRect());
            const overlaps = (first: DOMRect | null, second: DOMRect | null) =>
              Boolean(first && second) &&
              first!.left < second!.right - 1 && second!.left < first!.right - 1 &&
              first!.top < second!.bottom - 1 && second!.top < first!.bottom - 1;
            const regions = [shell, body, detail, footer].filter((node): node is HTMLElement => Boolean(node));
            const overflow = regions.some((node) => node.scrollWidth > node.clientWidth + 1 || node.scrollHeight > node.clientHeight + 2);
            const clipped = [...document.querySelectorAll<HTMLElement>('td, th, [data-chart-footer]')].some((node) => {
              const style = getComputedStyle(node);
              return (['hidden', 'clip', 'scroll', 'auto'].includes(style.overflowX) && node.scrollWidth > node.clientWidth + 1) ||
                (['hidden', 'clip', 'scroll', 'auto'].includes(style.overflowY) && node.scrollHeight > node.clientHeight + 2);
            });
            return {
              article: measureRect(article),
              sheet: measureRect(sheet),
              frame: measureRect(shell),
              artwork: artworkRects.map((rect) => ({ top: rect.top, right: rect.right, bottom: rect.bottom, left: rect.left, width: rect.width, height: rect.height })),
              chart: measureRect(body),
              detail: measureRect(detail),
              footer: measureRect(footer),
              svg: measureRect(svg),
              table: measureRect(table),
              articleWithinSheet: bounds(article?.getBoundingClientRect() ?? null, sheet?.getBoundingClientRect() ?? null),
              chartWithinFrame: bounds(body?.getBoundingClientRect() ?? null, shellRect),
              detailWithinFrame: !detail || bounds(detail.getBoundingClientRect(), shellRect),
              footerWithinSheet: bounds(footer?.getBoundingClientRect() ?? null, sheet?.getBoundingClientRect() ?? null),
              svgWithinChart: !svg || bounds(svg.getBoundingClientRect(), body?.getBoundingClientRect() ?? null),
              tableWithinDetail: !table || bounds(table.getBoundingClientRect(), detailRect ?? bodyRect),
              artworkWithinArticle: artworks.every((node) => bounds(node.getBoundingClientRect(), articleRect)),
              artworkBehindContent: artworks.every((node) =>
                getComputedStyle(node).pointerEvents === 'none' &&
                getComputedStyle(shell ?? article ?? document.body).zIndex === '1'),
              artworkOverlapPolicy: artworks.every((node) => {
                const overlapsContent = [bodyRect, detailRect, footerRect].some((region) => overlaps(node.getBoundingClientRect(), region));
                return !overlapsContent || node.dataset.chartArtworkOverlap === 'allowed';
              }),
              regionsDoNotOverlap: !overlaps(bodyRect, detailRect) && !overlaps(bodyRect, footerRect) && !overlaps(detailRect, footerRect),
              localizedTextFits: [...document.querySelectorAll<HTMLElement>('[data-person-name], [data-birth-line], td, th, [data-chart-footer]')].every((node) => {
                const style = getComputedStyle(node);
                return (!['hidden', 'clip', 'scroll', 'auto'].includes(style.overflowX) || node.scrollWidth <= node.clientWidth + 1) &&
                  (!['hidden', 'clip', 'scroll', 'auto'].includes(style.overflowY) || node.scrollHeight <= node.clientHeight + 2);
              }),
              overflow,
              clipped,
              chartFit: article?.dataset.chartFit ?? '',
              frameKind: article?.dataset.chartFrame ?? '',
              accessibleChart: !svg || Boolean(svg.getAttribute('aria-label')?.trim()),
              accessibleTables: [...document.querySelectorAll<HTMLTableElement>('table')].every((node) =>
                Boolean(node.querySelector('caption')?.textContent?.trim()) &&
                [...node.querySelectorAll('thead th')].every((header) => header.getAttribute('scope') === 'col')),
              fixtureMarker: Boolean(article?.querySelector('[data-fixture-marker]')),
              printMedia: matchMedia('print').matches
            };
          });
          const failures = Object.entries(metrics).filter(([key, value]) =>
            ['articleWithinSheet', 'chartWithinFrame', 'detailWithinFrame', 'footerWithinSheet', 'svgWithinChart',
              'tableWithinDetail', 'artworkWithinArticle', 'artworkBehindContent', 'artworkOverlapPolicy', 'regionsDoNotOverlap',
              'localizedTextFits', 'accessibleChart', 'accessibleTables'].includes(key) && value !== true);
          if (runtimeErrors.length) failures.push(['runtimeErrors', runtimeErrors.join(' | ')]);
          if (metrics.overflow) failures.push(['overflow', true]);
          if (metrics.clipped) failures.push(['clipped', true]);
          if (metrics.chartFit !== 'fit') failures.push(['chartFit', metrics.chartFit]);
          if (viewport.media === 'print' && metrics.printMedia !== true) failures.push(['printMedia', false]);
          const fixtureExpected = !['d1', 'chandra', 'surya'].includes(chart);
          if (metrics.fixtureMarker !== fixtureExpected) failures.push(['fixtureMarker', `${String(metrics.fixtureMarker)} expected ${String(fixtureExpected)}`]);
          result.metrics = metrics;
          result.ok = failures.length === 0;
          if (!result.ok) result.failure = failures.map(([key, value]) => `${key}=${String(value)}`).join('; ');
        } catch (error) {
          result.failure = error instanceof Error ? error.message : String(error);
        }
        results.push(result);
        console.log(`${result.ok ? 'ok  ' : 'FAIL'} ${template.slug}/${locale}/${chart}/${viewport.name}${result.failure ? ` — ${result.failure}` : ''}`);
        await page.close();
        page = await browser.newPage();
        attachRuntimeErrorListeners(page);
      }
    }
  }
}

const customerToken = process.env.KUNDLI_AUDIT_CUSTOMER_TOKEN ?? 'kundli-audit-missing-token';
const customerRoute = `${origin}/print/${customerToken}`;
const customerResponse = await page.goto(customerRoute, { waitUntil: 'domcontentloaded', timeout: 30_000 });
const customerHtml = await page.content();
const customerRouteResult: AuditResult = {
  template: 'customer-route',
  locale: 'n/a',
  chart: 'n/a',
  viewport: 'route',
  route: customerRoute,
  ok: (customerResponse?.status() === 404 || customerResponse?.ok() === true) &&
    !customerHtml.includes('data-fixture-marker') &&
    !customerHtml.includes('data-chart-artwork-overlap="fixture"'),
  metrics: {
    status: customerResponse?.status() ?? null,
    fixtureMarker: customerHtml.includes('data-fixture-marker')
  }
};
if (!customerRouteResult.ok) {
  customerRouteResult.failure = 'customer route exposed fixture markers or returned an unexpected status';
}
console.log(`${customerRouteResult.ok ? 'ok  ' : 'FAIL'} customer-route${customerRouteResult.failure ? ` — ${customerRouteResult.failure}` : ''}`);
await browser.close();
await mkdir(outDir, { recursive: true });
const failures = [
  ...results.filter((result) => !result.ok),
  ...(customerRouteResult.ok ? [] : [customerRouteResult])
];
const report = {
  origin,
  templates: TEMPLATES.map((template) => template.slug),
  locales: [...new Set(TEMPLATES.flatMap((template) => template.docLocales))].sort(),
  charts: [...REFERENCE_CHART_KINDS],
  viewports: viewports.map(({ name, width, height, media }) => ({ name, width, height, media })),
  total: results.length + 1,
  passed: results.length + 1 - failures.length,
  failed: failures.length,
  customerRoute: customerRouteResult,
  results
};
await writeFile(path.join(outDir, 'template-audit.json'), `${JSON.stringify(report, null, 2)}\n`, 'utf8');
await writeFile(
  path.join(outDir, 'template-audit.md'),
  [
    '# Kundli template audit',
    '',
    `- Cases: ${report.total}`,
    `- Passed: ${report.passed}`,
    `- Failed: ${report.failed}`,
    '',
    ...(failures.length
      ? ['## Failures', '', ...failures.map((failure) => `- \`${failure.template}/${failure.locale}/${failure.chart}/${failure.viewport}\`: ${failure.failure}`)]
      : ['All catalogue templates, supported locales, chart kinds, and viewports passed.']),
    ''
  ].join('\n'),
  'utf8'
);
if (failures.length) process.exitCode = 1;
