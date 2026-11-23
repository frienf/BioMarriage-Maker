import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import { TEMPLATES } from '../src/templates/catalog.ts';
import { pageThemeFor } from '../src/templates/kundli/page-theme.ts';
import { kundliLabels } from '../src/lib/kundli/labels.ts';
import { isVisibleLocalizedSubPeriod } from '../src/lib/kundli/dasha-render-check.ts';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const outDir = path.resolve('proofs/kundli');
const variants = ['north', 'south', 'stellium', 'detailed'] as const;
const artworkVariants = ['north', 'south', 'stellium'] as const;
const locales = ['en', 'hi', 'mr'] as const;
const themes = ['kumkum', 'ganesh-mangal', TEMPLATES.find((template) => template.layout === 'chitra')?.slug ?? 't1-lakshmi-elephants'] as const;
const artworkThemes = TEMPLATES
  .filter((template) => pageThemeFor(template).frame.kind === 'artwork')
  .map((template) => template.slug);
const cases = [
  ...themes.flatMap((theme) => variants.flatMap((variant) => locales.map((lang) => ({ theme, variant, lang })))),
  ...themes.flatMap((theme) => locales.map((lang) => ({ theme, variant: 'dasha' as const, lang }))),
  ...themes.flatMap((theme) => locales.map((lang) => ({ theme, variant: 'north' as const, lang, chart: 'd2' as const }))),
  ...artworkThemes.map((theme, index) => ({ theme, variant: artworkVariants[index % artworkVariants.length], lang: 'en' as const })),
  ...['t2-green-lotus', 't3-murugan-vel', 't4-stone-arch'].flatMap((theme) =>
    locales.filter((lang) => lang !== 'en').map((lang) => ({ theme, variant: 'stellium' as const, lang }))
  )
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
const page = await browser.newPage();

for (const item of cases) {
  const { theme, variant, lang } = item;
  const chart = 'chart' in item ? item.chart : undefined;
  const id = `${theme}.${variant}.${lang}${chart ? `.${chart}` : ''}`;
  await page.setViewportSize(variant === 'dasha' ? { width: 390, height: 844 } : { width: 1280, height: 900 });
  await page.emulateMedia({ media: variant === 'dasha' ? 'print' : 'screen' });
    const response = await page.goto(`${origin}/print/sample-kundli/${variant}?lang=${lang}&theme=${theme}${chart ? `&chart=${chart}` : ''}`, {
        waitUntil: 'domcontentloaded',
      timeout: 30_000
    });
    if (!response?.ok()) {
      failures.push(`${id}: route returned ${response?.status() ?? 'no response'}`);
      continue;
    }
    await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 15_000 });
       const result = await page.evaluate(({ locale, variant, chart, chartTitle, chartUnavailable, subPeriodLabel, fixtureLabel }) => {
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
       const inA4 = Boolean(sheetRect) && contentNodes.length === 4 && contentBounds.every((rect) =>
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
       const overlapsRegions = (first: ReturnType<typeof metrics>, second: ReturnType<typeof metrics>) =>
         Boolean(first && second) &&
         first!.left < second!.right - 1 &&
         second!.left < first!.right - 1 &&
         first!.top < second!.bottom - 1 &&
         second!.top < first!.bottom - 1;
        const nestedFit = Boolean(
         shell && body && detail && footer &&
         inside(regionMetrics.body, regionMetrics.shell) &&
         inside(regionMetrics.detail, regionMetrics.shell) &&
         inside(regionMetrics.footer, regionMetrics.shell) &&
         (!planetTable || inside(regionMetrics.planetTable, regionMetrics.detail)) &&
          planetTables.every((node) => noHorizontalOverflow(metrics(node))) &&
          (!table || inside(regionMetrics.table, regionMetrics.detail)) &&
         noScrollOverflow(regionMetrics.shell) &&
         noScrollOverflow(regionMetrics.body) &&
         noScrollOverflow(regionMetrics.detail) &&
          (!table || noHorizontalOverflow(regionMetrics.table)) &&
         noScrollOverflow(regionMetrics.footer) &&
         !overlapsRegions(regionMetrics.body, regionMetrics.detail) &&
         !overlapsRegions(regionMetrics.body, regionMetrics.footer) &&
         !overlapsRegions(regionMetrics.detail, regionMetrics.footer) &&
          (!timeline || (inside(regionMetrics.timeline, regionMetrics.body) && noScrollOverflow(regionMetrics.timeline)))
        );
        const dashaResponsive = variant !== 'dasha' || Boolean(
          timeline &&
          getComputedStyle(timeline).gridTemplateColumns.split(' ').length === 1 &&
          [...timeline.querySelectorAll(':scope > li')].every((item) => getComputedStyle(item).display === 'grid')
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
          locale: lang,
          variant,
          chart,
          chartTitle: kundliLabels(lang).ui.chartTitles[chart === 'd2' ? 'd2' : variant === 'dasha' ? 'dasha' : 'd1'],
          chartUnavailable: kundliLabels(lang).ui.chartUnavailable,
          subPeriodLabel: kundliLabels(lang).ui.subPeriod,
         fixtureLabel: kundliLabels(lang).ui.fixture
       });

       if (result.height > 1125) failures.push(`${id}: article height ${result.height}`);
       if (result.longHeight > 1125) failures.push(`${id}: long-text article height ${result.longHeight}`);
       if (!result.inA4) failures.push(`${id}: rendered content/footer bounds exceed A4: ${JSON.stringify(result.contentBounds)}`);
       if (result.chartFit !== 'fit') failures.push(`${id}: arithmetic chart fit marker is ${result.chartFit || 'missing'}`);
       if (!result.articleWithinA4) failures.push(`${id}: rendered article scroll bounds exceed A4`);
       if (!result.nestedFit) failures.push(`${id}: nested chart regions overflow or escape their parent`);
       if (result.planetTableWidths.some((table) => table.right > table.detailRight + 1 || table.scrollWidth > table.clientWidth + 1)) {
         failures.push(`${id}: planet table overflows its detail column: ${JSON.stringify(result.planetTableWidths)}`);
       }
       if (variant === 'detailed' && (
         !result.nestedFit ||
         result.planetTableWidths.length !== 2 ||
         result.planetTableWidths.some((table) =>
           table.columns !== 6 ||
           table.right > table.detailRight + 1 ||
           table.scrollWidth > table.clientWidth + 1
         )
       )) {
         failures.push(`${id}: detailed six-column tables do not fit: ${JSON.stringify(result.planetTableWidths)}`);
       }
       if (result.lang !== lang) failures.push(`${id}: article lang is ${result.lang || 'missing'}`);
       if (!result.inBounds) failures.push(`${id}: label outside its cell`);
       if (result.overlaps) failures.push(`${id}: label boxes overlap`);
       if (!result.tablesAccessible) failures.push(`${id}: table captions or column scopes are missing`);
       if (variant !== 'dasha' && !chart && (!result.chartAriaLabel || !result.chartAriaLabel.includes(result.chartTitle))) {
         failures.push(`${id}: chart has no localized accessible name`);
       }
       if (result.forbidden) failures.push(`${id}: forbidden SVG elements: ${result.forbidden}`);
         if (chart === 'd2') {
           if (!result.unavailableVisible || !result.unavailableText.includes(result.chartUnavailable)) {
             failures.push(`${id}: localized unavailable state is not visibly rendered`);
           }
           if (result.chartAriaLabel || result.fixtureVisible) failures.push(`${id}: unavailable customer path exposes chart or fixture data`);
         } else if (variant === 'dasha') {
           const currentSubPeriodVisible = result.currentSubPeriodCheck
             ? isVisibleLocalizedSubPeriod(result.currentSubPeriodCheck)
             : false;
          if (result.timelineRows !== 5) failures.push(`${id}: expected 5 Dasha periods, got ${result.timelineRows}`);
          if (!result.hasCurrentSubPeriod) failures.push(`${id}: Dasha current sub-period is missing`);
          if (!currentSubPeriodVisible) failures.push(`${id}: Dasha current sub-period is hidden, clipped, or lacks visible localized text`);
           if (!result.dashaResponsive) failures.push(`${id}: Dasha narrow layout did not stack responsively`);
           if (!result.printMedia) failures.push(`${id}: Dasha checker did not run with print media`);
           if (!result.hasLocalizedFixtureMarker) failures.push(`${id}: Dasha fixture marker is missing or not localized`);
           if (!result.dashaAriaLabel.includes(result.chartTitle)) failures.push(`${id}: Dasha timeline has no localized accessible name`);
           if (result.currentItems !== 1) failures.push(`${id}: expected one aria-current Dasha period, got ${result.currentItems}`);
       } else if (result.rows !== 9) {
        failures.push(`${id}: expected 9 table rows, got ${result.rows}`);
      }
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
