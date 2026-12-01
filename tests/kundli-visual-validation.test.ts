import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';

test('visual validation: D1 chart renders with reference-locked structure', async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1200, height: 1600 });
  await page.goto(`${origin}/print/sample-kundli/north?chart=d1&lang=en&theme=akash`, {
    waitUntil: 'domcontentloaded', timeout: 30000
  });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30000 });

  // Extract SVG from page
  const svgInfo = await page.evaluate(() => {
    const svg = document.querySelector('svg[data-chart-id="d1"]');
    if (!svg) return null;
    return {
      viewBox: svg.getAttribute('viewBox'),
      preserveAspectRatio: svg.getAttribute('preserveAspectRatio'),
      width: svg.getAttribute('width'),
      height: svg.getAttribute('height'),
      chartId: svg.getAttribute('data-chart-id'),
      sourceHash: svg.getAttribute('data-reference-source-hash'),
      frameLines: document.querySelectorAll('line').length,
      housePolygons: document.querySelectorAll('polygon').length,
      signAnchors: document.querySelectorAll('text[data-sign-anchor]').length,
      lagnaMarker: !!document.querySelector('text[data-lagna-marker]'),
      planetLabels: document.querySelectorAll('text[data-planet-label]').length,
      tableElement: !!document.querySelector('g[data-chart-table]'),
      tableRows: document.querySelectorAll('g[data-table-row]').length,
      degreeAnnotations: document.querySelectorAll('tspan[data-degree-annotation]').length,
      planetNames: Array.from(document.querySelectorAll('text[data-planet-label]')).map(el => el.textContent?.trim())
    };
  });

  assert.ok(svgInfo, 'SVG element found');
  assert.equal(svgInfo.viewBox, '0 0 896 1200', 'viewBox matches reference');
  assert.equal(svgInfo.preserveAspectRatio, 'xMidYMid meet', 'aspect ratio preserved');
  assert.equal(svgInfo.chartId, 'd1', 'chart ID correct');
  assert.equal(svgInfo.sourceHash, '2EFE7885900EBF0D36DBD89054721A85755CF47D5A6EAA8D990A3418ED45028B', 'source hash matches reference image');
  assert.equal(svgInfo.frameLines, 8, '8 frame segments (double frame)');
  assert.equal(svgInfo.housePolygons, 12, '12 house polygons');
  assert.equal(svgInfo.signAnchors, 12, '12 sign anchors');
  assert.ok(svgInfo.lagnaMarker, 'Lagna marker present');
  assert.equal(svgInfo.planetLabels, 9, '9 planet labels');
  assert.ok(svgInfo.tableElement, 'SVG table element present');
  assert.equal(svgInfo.tableRows, 9, '9 table data rows');
  assert.equal(svgInfo.degreeAnnotations, 9, '9 degree annotations');
  assert.ok(svgInfo.planetNames.includes('Sun'), 'Sun planet present');
  assert.ok(svgInfo.planetNames.includes('Moon'), 'Moon planet present');
  assert.ok(svgInfo.planetNames.includes('Mars'), 'Mars planet present');

  await browser.close();
});

test('visual validation: D9 chart renders with reference-locked structure', async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1200, height: 1600 });
  await page.goto(`${origin}/print/sample-kundli/north?chart=d9&lang=en&theme=akash`, {
    waitUntil: 'domcontentloaded', timeout: 30000
  });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30000 });

  const svgInfo = await page.evaluate(() => {
    const svg = document.querySelector('svg[data-chart-id="d9"]');
    if (!svg) return null;
    return {
      viewBox: svg.getAttribute('viewBox'),
      preserveAspectRatio: svg.getAttribute('preserveAspectRatio'),
      chartId: svg.getAttribute('data-chart-id'),
      sourceHash: svg.getAttribute('data-reference-source-hash'),
      housePolygons: document.querySelectorAll('polygon').length,
      signAnchors: document.querySelectorAll('text[data-sign-anchor]').length,
      lagnaMarker: !!document.querySelector('text[data-lagna-marker]'),
      planetLabels: document.querySelectorAll('text[data-planet-label]').length,
      tableElement: !!document.querySelector('g[data-chart-table]'),
      tableRows: document.querySelectorAll('g[data-table-row]').length
    };
  });

  assert.ok(svgInfo, 'D9 SVG element found');
  assert.equal(svgInfo.viewBox, '0 0 896 1200', 'D9 viewBox matches reference');
  assert.equal(svgInfo.preserveAspectRatio, 'xMidYMid meet', 'D9 aspect ratio preserved');
  assert.equal(svgInfo.chartId, 'd9', 'D9 chart ID correct');
  assert.equal(svgInfo.sourceHash, '12A3B9977503ACCA4361A647A4E63DAEEDB6D89A637DC5579BB1A0DE234842D7', 'D9 source hash matches reference');
  assert.equal(svgInfo.housePolygons, 12, 'D9: 12 house polygons');
  assert.equal(svgInfo.signAnchors, 12, 'D9: 12 sign anchors');
  assert.ok(svgInfo.lagnaMarker, 'D9: Lagna marker present');
  assert.equal(svgInfo.planetLabels, 9, 'D9: 9 planet labels');
  assert.ok(svgInfo.tableElement, 'D9: SVG table element present');
  assert.equal(svgInfo.tableRows, 9, 'D9: 9 table data rows');

  await browser.close();
});

test('visual validation: D2 chart renders with reference-locked structure', async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1200, height: 1600 });
  await page.goto(`${origin}/print/sample-kundli/north?chart=d2&lang=en&theme=akash`, {
    waitUntil: 'domcontentloaded', timeout: 30000
  });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30000 });

  const svgInfo = await page.evaluate(() => {
    const svg = document.querySelector('svg[data-chart-id="d2"]');
    if (!svg) return null;
    return {
      viewBox: svg.getAttribute('viewBox'),
      preserveAspectRatio: svg.getAttribute('preserveAspectRatio'),
      chartId: svg.getAttribute('data-chart-id'),
      sourceHash: svg.getAttribute('data-reference-source-hash'),
      housePolygons: document.querySelectorAll('polygon').length,
      signAnchors: document.querySelectorAll('text[data-sign-anchor]').length,
      lagnaMarker: !!document.querySelector('text[data-lagna-marker]'),
      planetLabels: document.querySelectorAll('text[data-planet-label]').length,
      tableElement: !!document.querySelector('g[data-chart-table]'),
      tableRows: document.querySelectorAll('g[data-table-row]').length
    };
  });

  assert.ok(svgInfo, 'D2 SVG element found');
  assert.equal(svgInfo.viewBox, '0 0 896 1200', 'D2 viewBox matches reference');
  assert.equal(svgInfo.preserveAspectRatio, 'xMidYMid meet', 'D2 aspect ratio preserved');
  assert.equal(svgInfo.chartId, 'd2', 'D2 chart ID correct');
  assert.equal(svgInfo.sourceHash, '7B204AAA9C2BB76834214CCC73FED10E759EBB038BA914337440619FC022A73B', 'D2 source hash matches reference');
  assert.equal(svgInfo.housePolygons, 12, 'D2: 12 house polygons');
  assert.equal(svgInfo.signAnchors, 12, 'D2: 12 sign anchors');
  assert.ok(svgInfo.lagnaMarker, 'D2: Lagna marker present');
  assert.equal(svgInfo.planetLabels, 9, 'D2: 9 planet labels');
  assert.ok(svgInfo.tableElement, 'D2: SVG table element present');
  assert.equal(svgInfo.tableRows, 9, 'D2: 9 table data rows');

  await browser.close();
});

test('visual validation: D4 chart returns unavailable state', async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1200, height: 1600 });
  await page.goto(`${origin}/print/sample-kundli/north?chart=d4&lang=en&theme=akash`, {
    waitUntil: 'domcontentloaded', timeout: 30000
  });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30000 });

  const svgCount = await page.evaluate(() => document.querySelectorAll('svg[data-chart-id="d4"]').length);
  const unavailable = await page.evaluate(() => !!document.querySelector('[data-chart-unavailable]'));

  assert.equal(svgCount, 0, 'D4: no SVG chart rendered (no fabricated manifest)');
  assert.ok(unavailable, 'D4: unavailable state shown');

  await browser.close();
});

test('visual validation: theme does not change normalized geometry', async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1200, height: 1600 });

  // Render with akash theme
  await page.goto(`${origin}/print/sample-kundli/north?chart=d1&lang=en&theme=akash`, {
    waitUntil: 'domcontentloaded', timeout: 30000
  });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30000 });
  const akashSignX = await page.evaluate(() => {
    const el = document.querySelector('text[data-sign-anchor="d1-sign-1"]');
    return el ? el.getAttribute('x') : null;
  });

  // Render with surya theme
  await page.goto(`${origin}/print/sample-kundli/north?chart=d1&lang=en&theme=surya`, {
    waitUntil: 'domcontentloaded', timeout: 30000
  });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30000 });
  const suryaSignX = await page.evaluate(() => {
    const el = document.querySelector('text[data-sign-anchor="d1-sign-1"]');
    return el ? el.getAttribute('x') : null;
  });

  assert.equal(akashSignX, suryaSignX, 'Sign anchor X position is theme-invariant');
  assert.equal(akashSignX, '448', 'Sign 1 anchor at x=448 (manifest coordinate)');

  await browser.close();
});

test('visual validation: 360px narrow width preserves 440px square canvas', async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto(`${origin}/print/sample-kundli/north?chart=d1&lang=en&theme=akash`, {
    waitUntil: 'domcontentloaded', timeout: 30000
  });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30000 });

  const canvasInfo = await page.evaluate(() => {
    const canvas = document.querySelector('div[data-chart-canvas]');
    if (!canvas) return null;
    return {
      width: canvas.style.width,
      height: canvas.style.height,
      transform: canvas.style.transform,
      svgWidth: document.querySelector('svg')?.getAttribute('width'),
      svgHeight: document.querySelector('svg')?.getAttribute('height')
    };
  });

  assert.ok(canvasInfo, 'Canvas element found');
  assert.equal(canvasInfo.svgWidth, '440', 'SVG width stays 440px at narrow viewport');
  assert.equal(canvasInfo.svgHeight, '440', 'SVG height stays 440px at narrow viewport');
  assert.ok(canvasInfo.transform.includes('scale'), 'CSS transform used for scaling');

  await browser.close();
});
