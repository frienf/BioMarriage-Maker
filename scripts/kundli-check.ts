import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import { kundliLabels } from '../src/lib/kundli/labels.ts';
import { isVisibleLocalizedSubPeriod } from '../src/lib/kundli/dasha-render-check.ts';
import { REFERENCE_CHART_KINDS } from '../src/lib/kundli/charts/types.ts';
import { templateBySlug } from '../src/templates/catalog.ts';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const outDir = path.resolve('proofs/kundli');
const locales = ['en', 'hi', 'mr'] as const;
const themes = [
  'kumkum',
  'ganesh-mangal',
  'saraswati',
  'hindi-paramparik',
  'saral',
  'akash',
  'mayur',
  't2-green-lotus',
  't3-murugan-vel',
  't4-stone-arch'
] as const;
const viewports = [
  { name: 'print', width: 794, height: 1123, media: 'print' as const },
  { name: 'editor', width: 445, height: 630, media: 'screen' as const }
];
const cases = [
  ...themes.flatMap((theme) => locales.flatMap((lang) => REFERENCE_CHART_KINDS.map((chart) => ({
    theme,
    variant: chart === 'dasha' ? 'dasha' as const : 'north' as const,
    lang,
    chart
  }))))
].filter((item, index, all) =>
  all.findIndex((other) =>
    other.theme === item.theme &&
    other.variant === item.variant &&
    other.lang === item.lang &&
    ('chart' in other ? other.chart : undefined) === ('chart' in item ? item.chart : undefined)
  ) === index
);
const failures: string[] = [];

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();

for (const item of cases) {
  const { theme, variant, lang } = item;
  const chart = 'chart' in item ? item.chart : undefined;
  const template = templateBySlug(theme);
  const locale = template?.docLocales.includes(lang) ? lang : template?.docLocales[0] ?? lang;
  for (const viewport of viewports) {
    const page = await browser.newPage();
    const id = `${theme}.${variant}.${lang}.${chart ?? 'd1'}.${viewport.name}`;
    const titleKind = chart ?? (variant === 'dasha' ? 'dasha' : 'd1');
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.emulateMedia({ media: viewport.media });
    let response;
    try {
      response = await page.goto(`${origin}/print/sample-kundli/${variant}?lang=${lang}&theme=${theme}${chart ? `&chart=${chart}` : ''}`, {
        waitUntil: 'commit',
        timeout: 60_000
      });
    } catch (error) {
      failures.push(`${id}: navigation failed: ${error instanceof Error ? error.message : String(error)}`);
      console.log(`FAIL ${id}`);
      await page.close();
      continue;
    }
    if (!response?.ok()) {
      failures.push(`${id}: route returned ${response?.status() ?? 'no response'}`);
      await page.close();
      continue;
    }
    try {
      // Cold dev compilation can exceed the navigation timeout for the first
      // locale/chart combination; readiness is still bounded independently.
      await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 60_000 });
    } catch (error) {
      failures.push(`${id}: readiness failed: ${error instanceof Error ? error.message : String(error)}`);
      console.log(`FAIL ${id}`);
      await page.close();
      continue;
    }
       const result = await page.evaluate(({ locale, variant, chart, chartTitle, chartUnavailable, subPeriodLabel, fixtureLabel, print }) => {
       const article = document.querySelector('article');
       const sheet = document.querySelector<HTMLElement>('.print-sheet');
       const sheetRect = sheet?.getBoundingClientRect();
       const shell = article?.querySelector<HTMLElement>('[data-chart-shell]');
         const body = article?.querySelector<HTMLElement>('[data-chart-body]');
         const dashaRegion = article?.querySelector<HTMLElement>('[data-dasha-timeline]');
         const timeline = article?.querySelector<HTMLElement>('[data-chart-timeline]');
        const currentSubPeriod = timeline?.querySelector<HTMLElement>('[data-current-sub-period]');
        const fixtureMarker = article?.querySelector<HTMLElement>('[data-fixture-marker]');
       const detail = article?.querySelector<HTMLElement>('[data-chart-detail]');
        const planetTable = article?.querySelector<HTMLElement>('[data-planet-table]');
        const planetTables = [...(planetTable?.querySelectorAll<HTMLElement>('table') ?? [])];
        const table = detail?.querySelector<HTMLElement>('table');
        const tables = [...(article?.querySelectorAll<HTMLTableElement>('table') ?? [])];
        const currentItems = [...(timeline?.querySelectorAll<HTMLElement>('[aria-current="true"]') ?? [])];
        const unavailable = article?.querySelector<HTMLElement>('[data-chart-unavailable]');
        const footer = article?.querySelector<HTMLElement>('[data-chart-footer]');
        const svg = article?.querySelector('svg[role="img"]');
        const visible = (node: HTMLElement | null | undefined) => {
          if (!node) return false;
          const style = getComputedStyle(node);
          const rect = node.getBoundingClientRect();
          return style.display !== 'none' &&
            style.visibility !== 'hidden' &&
            Number(style.opacity) > 0 &&
            rect.width > 0 &&
            rect.height > 0;
        };
      const labels = [...document.querySelectorAll<SVGTextElement>('[data-label]')];
      const cells = [...document.querySelectorAll<SVGGElement>('[data-cell]')];
      const inBounds = labels.every((label) => {
        const cell = label.closest<SVGGElement>('[data-cell]');
        const raw = cell?.dataset.box?.split(',').map(Number);
        if (!raw || raw.length !== 4) return false;
        const [x, y, w, h] = raw;
        const fontPx = Number(label.getAttribute('font-size') ?? 0);
        const labelWidth = [...(label.textContent ?? '')].reduce((sum, glyph) =>
          sum + (glyph === '(' || glyph === ')' || glyph === '+' ? 0.35 : glyph === ' ' ? 0.3 : 0.9), 0
        ) * fontPx;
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
        if (variant !== 'dasha' && timeline) {
         const extra = document.createElement('div');
         extra.textContent = longText;
          timeline.querySelector('li')?.append(extra);
        }
        const currentSubPeriodRect = currentSubPeriod?.getBoundingClientRect();
        const currentSubPeriodStyle = currentSubPeriod ? getComputedStyle(currentSubPeriod) : null;
        const fixtureMarkerRect = fixtureMarker?.getBoundingClientRect();
        const fixtureMarkerStyle = fixtureMarker ? getComputedStyle(fixtureMarker) : null;
        let effectiveOpacity = 1;
        let hiddenAncestor = false;
        const hiddenDescendant = currentSubPeriod
          ? [...currentSubPeriod.querySelectorAll<HTMLElement>('*')].some((node) => {
            const style = getComputedStyle(node);
            return node.hidden ||
              node.getAttribute('aria-hidden') === 'true' ||
              style.display === 'none' ||
              style.visibility === 'hidden' ||
              style.visibility === 'collapse' ||
              Number(style.opacity) === 0;
          })
          : false;
        let clipped = false;
        if (currentSubPeriod && currentSubPeriodRect) {
          for (let node: HTMLElement | null = currentSubPeriod; node; node = node.parentElement) {
            const style = getComputedStyle(node);
            effectiveOpacity *= Number(style.opacity);
            if (node !== currentSubPeriod && (
              node.hidden ||
              node.getAttribute('aria-hidden') === 'true' ||
              style.display === 'none' ||
              style.visibility === 'hidden' ||
              style.visibility === 'collapse'
            )) hiddenAncestor = true;
            const overflowX = style.overflowX;
            const overflowY = style.overflowY;
            const rect = node.getBoundingClientRect();
            if ((['hidden', 'clip', 'scroll', 'auto'].includes(overflowX) &&
              (currentSubPeriodRect.left < rect.left - 1 || currentSubPeriodRect.right > rect.right + 1)) ||
              (['hidden', 'clip', 'scroll', 'auto'].includes(overflowY) &&
                (currentSubPeriodRect.top < rect.top - 1 || currentSubPeriodRect.bottom > rect.bottom + 1))) {
              clipped = true;
            }
          }
        }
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
        const expectedContentRegions = variant === 'dasha' ? 3 : 4;
        const inA4 = Boolean(sheetRect) && contentNodes.length === expectedContentRegions && contentBounds.every((rect) =>
         rect.top >= sheetRect!.top - 1 &&
         rect.left >= sheetRect!.left - 1 &&
         rect.right <= sheetRect!.right + 1 &&
         rect.bottom <= sheetRect!.bottom + 1
       );
       const articleRect = article?.getBoundingClientRect();
       const metrics = (node: HTMLElement | null | undefined) => {
         if (!node) return null;
         const rect = node.getBoundingClientRect();
         return {
           top: rect.top,
           right: rect.right,
           bottom: rect.bottom,
           left: rect.left,
           scrollHeight: node.scrollHeight,
           clientHeight: node.clientHeight,
           scrollWidth: node.scrollWidth,
           clientWidth: node.clientWidth
         };
       };
        const regionMetrics = {
         shell: metrics(shell),
         body: metrics(body),
         timeline: metrics(timeline),
         detail: metrics(detail),
         planetTable: metrics(planetTable),
         table: metrics(table),
           footer: metrics(footer)
         };
         const tableParent = detail && detail.clientHeight > 0 ? detail : body;
         const tableParentMetrics = metrics(tableParent);
        const inside = (child: ReturnType<typeof metrics>, parent: ReturnType<typeof metrics>) =>
          Boolean(child && parent) &&
         child!.top >= parent!.top - 1 &&
         child!.left >= parent!.left - 1 &&
          child!.right <= parent!.right + 1 &&
          child!.bottom <= parent!.bottom + 1;
        const contains = (child: DOMRect | undefined, parent: ReturnType<typeof metrics> | DOMRect | undefined) =>
          Boolean(child && parent) &&
          child!.top >= parent!.top - 1 &&
          child!.left >= parent!.left - 1 &&
          child!.right <= parent!.right + 1 &&
          child!.bottom <= parent!.bottom + 1;
        const currentSubPeriodContained = {
          timeline: contains(currentSubPeriodRect, regionMetrics.timeline),
          body: contains(currentSubPeriodRect, regionMetrics.body),
          sheet: contains(currentSubPeriodRect, sheetRect)
        };
        const noScrollOverflow = (region: ReturnType<typeof metrics>) =>
          Boolean(region) &&
          region!.scrollHeight <= region!.clientHeight + 1 &&
          region!.scrollWidth <= region!.clientWidth + 1;
        const noHorizontalOverflow = (region: ReturnType<typeof metrics>) =>
          Boolean(region) && region!.scrollWidth <= region!.clientWidth + 1;
        const svgRect = svg?.getBoundingClientRect();
        const bodyRect = body?.getBoundingClientRect();
        const svgFit = !svg || (Boolean(svgRect && bodyRect) &&
          svgRect!.left >= bodyRect!.left - 1 &&
          svgRect!.right <= bodyRect!.right + 1 &&
          svgRect!.top >= bodyRect!.top - 1 &&
          svgRect!.bottom <= bodyRect!.bottom + 1);
        const tableFit = Boolean(!table || (regionMetrics.table && tableParentMetrics &&
          inside(regionMetrics.table, tableParentMetrics) && noHorizontalOverflow(regionMetrics.table)));
        const footerFit = Boolean(regionMetrics.footer && sheetRect &&
          inside(regionMetrics.footer, metrics(sheet)));
        const artworkSafeArea = article?.dataset.chartFrame !== 'artwork' ||
          Boolean(shell && contentNodes.every((node) => inside(metrics(node), regionMetrics.shell)));
        const localizedTextNodes = [
          ...article?.querySelectorAll<HTMLElement>('[data-person-name], [data-birth-line], td, th, [data-chart-footer]') ?? []
        ];
        const localizedTextFit = localizedTextNodes.every((node) => {
          const style = getComputedStyle(node);
          const constrainsX = ['hidden', 'clip', 'scroll', 'auto'].includes(style.overflowX);
          const constrainsY = ['hidden', 'clip', 'scroll', 'auto'].includes(style.overflowY);
          return (!constrainsX || node.scrollWidth <= node.clientWidth + 1) &&
            (!constrainsY || node.scrollHeight <= node.clientHeight + 2);
        });
       const overlapsRegions = (first: ReturnType<typeof metrics>, second: ReturnType<typeof metrics>) =>
         Boolean(first && second) &&
         first!.left < second!.right - 1 &&
         second!.left < first!.right - 1 &&
         first!.top < second!.bottom - 1 &&
         second!.top < first!.bottom - 1;
        const detailFit = variant === 'dasha'
          ? !detail
          : Boolean(
            detail &&
            inside(regionMetrics.detail, regionMetrics.shell) &&
            noScrollOverflow(regionMetrics.detail)
          );
        const nestedFit = Boolean(
          shell && body && footer &&
          inside(regionMetrics.body, regionMetrics.shell) &&
          detailFit &&
          inside(regionMetrics.footer, regionMetrics.shell) &&
          (!planetTable || inside(regionMetrics.planetTable, regionMetrics.detail)) &&
          planetTables.every((node) => noHorizontalOverflow(metrics(node))) &&
           (!table || inside(regionMetrics.table, tableParentMetrics)) &&
          noScrollOverflow(regionMetrics.shell) &&
          noScrollOverflow(regionMetrics.body) &&
          detailFit &&
          (!table || noHorizontalOverflow(regionMetrics.table)) &&
         noScrollOverflow(regionMetrics.footer) &&
         !overlapsRegions(regionMetrics.body, regionMetrics.detail) &&
         !overlapsRegions(regionMetrics.body, regionMetrics.footer) &&
         !overlapsRegions(regionMetrics.detail, regionMetrics.footer) &&
          (!timeline || (inside(regionMetrics.timeline, regionMetrics.body) && noScrollOverflow(regionMetrics.timeline)))
        );
         const dashaResponsive = variant !== 'dasha' || print || Boolean(
          timeline &&
          getComputedStyle(timeline).gridTemplateColumns.split(' ').length === 1 &&
          [...timeline.querySelectorAll(':scope > li')].every((item) => getComputedStyle(item).display === 'grid')
        );
         const dashaPrint = variant !== 'dasha' || !print || Boolean(
          timeline &&
          getComputedStyle(timeline).gridTemplateColumns.split(' ').length === 5 &&
          [...timeline.querySelectorAll(':scope > li')].every((item) => getComputedStyle(item).display !== 'grid')
        );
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
          nestedFit,
          svgFit,
          tableFit,
          footerFit,
          artworkSafeArea,
          localizedTextFit,
         timelineRows: timeline?.querySelectorAll(':scope > li').length ?? 0,
          hasCurrentSubPeriod: currentSubPeriod !== null,
          currentSubPeriodCheck: currentSubPeriod && currentSubPeriodRect && currentSubPeriodStyle ? {
            renderedText: currentSubPeriod.innerText ?? '',
            label: subPeriodLabel,
            display: currentSubPeriodStyle.display,
            visibility: currentSubPeriodStyle.visibility,
            effectiveOpacity,
            hiddenAncestor,
            hiddenDescendant,
            clipped,
            width: currentSubPeriodRect.width,
            height: currentSubPeriodRect.height,
            containedInTimeline: currentSubPeriodContained.timeline,
            containedInBody: currentSubPeriodContained.body,
            containedInSheet: currentSubPeriodContained.sheet
          } : null,
          hasLocalizedFixtureMarker: Boolean(
            fixtureMarker &&
            fixtureMarker.innerText.trim().includes(fixtureLabel) &&
            fixtureMarkerStyle &&
            fixtureMarkerStyle.display !== 'none' &&
            fixtureMarkerStyle.visibility !== 'hidden' &&
            Number(fixtureMarkerStyle.opacity) > 0 &&
            fixtureMarkerRect &&
            fixtureMarkerRect.width > 0 &&
            fixtureMarkerRect.height > 0
          ),
          dashaResponsive,
          dashaPrint,
          printMedia: matchMedia('print').matches,
         regionMetrics,
         planetTableWidths: planetTables.map((node) => {
            const rect = node.getBoundingClientRect();
            return {
              right: rect.right,
              detailRight: detail?.getBoundingClientRect().right ?? 0,
              scrollWidth: node.scrollWidth,
              clientWidth: node.clientWidth,
              columns: node.querySelectorAll('thead th').length
           };
         }),
         chart,
         chartTitle,
         chartUnavailable,
         chartAriaLabel: svg?.getAttribute('aria-label') ?? '',
         dashaAriaLabel: dashaRegion?.getAttribute('aria-label') ?? '',
         currentItems: currentItems.length,
         tablesAccessible: tables.every((node) =>
           Boolean(node.querySelector('caption')?.textContent?.trim()) &&
           [...node.querySelectorAll('thead th')].length > 0 &&
           [...node.querySelectorAll('thead th')].every((header) => header.getAttribute('scope') === 'col')
         ),
         unavailableText: unavailable?.innerText ?? '',
         unavailableVisible: visible(unavailable),
         fixtureVisible: visible(fixtureMarker),
        overlaps,
        aria: svg?.getAttribute('aria-label') ?? '',
        forbidden: document.querySelectorAll('pattern,linearGradient,radialGradient,filter,mask,image').length,
        rows: document.querySelectorAll('table tbody tr').length,
        labels: labels.map((label) => label.textContent ?? ''),
         cellLabels,
         inA4,
         contentBounds
       };
        }, {
          locale,
          variant,
          chart,
          chartTitle: kundliLabels(locale).ui.chartTitles[titleKind],
          chartUnavailable: kundliLabels(locale).ui.chartUnavailable,
          subPeriodLabel: kundliLabels(locale).ui.subPeriod,
          fixtureLabel: kundliLabels(locale).ui.fixture,
          print: viewport.media === 'print'
       });

       if (result.height > 1125) failures.push(`${id}: article height ${result.height}`);
       if (result.longHeight > 1125) failures.push(`${id}: long-text article height ${result.longHeight}`);
       if (!result.inA4) failures.push(`${id}: rendered content/footer bounds exceed A4: ${JSON.stringify(result.contentBounds)}`);
       if (result.chartFit !== 'fit') failures.push(`${id}: arithmetic chart fit marker is ${result.chartFit || 'missing'}`);
       if (!result.articleWithinA4) failures.push(`${id}: rendered article scroll bounds exceed A4`);
        if (!result.nestedFit) failures.push(`${id}: nested chart regions overflow or escape their parent`);
        if (!result.svgFit) failures.push(`${id}: chart SVG escapes its chart body`);
        if (!result.tableFit) failures.push(`${id}: chart table escapes its detail bounds`);
        if (!result.footerFit) failures.push(`${id}: chart footer escapes the sheet`);
        if (!result.artworkSafeArea) failures.push(`${id}: chart content collides with artwork safe area`);
        if (!result.localizedTextFit) failures.push(`${id}: localized text is clipped`);
       if (result.planetTableWidths.some((table) => table.right > table.detailRight + 1 || table.scrollWidth > table.clientWidth + 1)) {
         failures.push(`${id}: planet table overflows its detail column: ${JSON.stringify(result.planetTableWidths)}`);
       }
       if (result.lang !== locale) failures.push(`${id}: article lang is ${result.lang || 'missing'}`);
       if (!result.inBounds) failures.push(`${id}: label outside its cell`);
       if (result.overlaps) failures.push(`${id}: label boxes overlap`);
       if (!result.tablesAccessible) failures.push(`${id}: table captions or column scopes are missing`);
        if (variant !== 'dasha' && (!result.chartAriaLabel || !result.chartAriaLabel.includes(result.chartTitle))) {
          failures.push(`${id}: chart has no localized accessible name`);
        }
        if (result.forbidden) failures.push(`${id}: forbidden SVG elements: ${result.forbidden}`);
         const designOnly = chart !== 'd1' && chart !== 'chandra' && chart !== 'surya';
        if (result.fixtureVisible !== designOnly) {
          failures.push(`${id}: fixture marker provenance is incorrect`);
        }
        if (variant === 'dasha') {
           const currentSubPeriodVisible = result.currentSubPeriodCheck
             ? isVisibleLocalizedSubPeriod(result.currentSubPeriodCheck)
             : false;
          if (result.timelineRows !== 5) failures.push(`${id}: expected 5 Dasha periods, got ${result.timelineRows}`);
          if (!result.hasCurrentSubPeriod) failures.push(`${id}: Dasha current sub-period is missing`);
          if (!currentSubPeriodVisible) failures.push(`${id}: Dasha current sub-period is hidden, clipped, or lacks visible localized text`);
            if (!result.dashaResponsive) failures.push(`${id}: Dasha narrow layout did not stack responsively`);
            if (!result.dashaPrint) failures.push(`${id}: Dasha print layout did not preserve five columns`);
            if (viewport.media === 'print' && !result.printMedia) failures.push(`${id}: Dasha checker did not run with print media`);
           if (!result.hasLocalizedFixtureMarker) failures.push(`${id}: Dasha fixture marker is missing or not localized`);
           if (!result.dashaAriaLabel.includes(result.chartTitle)) failures.push(`${id}: Dasha timeline has no localized accessible name`);
           if (result.currentItems !== 1) failures.push(`${id}: expected one aria-current Dasha period, got ${result.currentItems}`);
       } else if (result.rows !== 9) {
        failures.push(`${id}: expected 9 table rows, got ${result.rows}`);
      }
      if (theme === 'ganesh-mangal' && !result.devotionalChrome) failures.push(`${id}: devotional chrome is missing`);
      if (theme !== 'ganesh-mangal' && result.devotionalChrome) failures.push(`${id}: unexpected devotional chrome`);
       if (process.env.KUNDLI_SCREENSHOTS === '1') {
         await page.screenshot({ path: path.join(outDir, `${id}.png`), fullPage: true });
       }
         console.log(`${failures.some((failure) => failure.startsWith(`${id}:`)) ? 'FAIL' : 'ok  '} ${id}`);
      await page.close();
    }
  }

await browser.close();
if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log(`Kundli checks passed (${cases.length * viewports.length} rendered cases).`);
