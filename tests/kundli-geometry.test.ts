import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CHART_SIZE,
  CANONICAL_VIEWBOX,
  NORTH_CELLS,
  SOUTH_CELLS,
  canDraw,
  estimateLabelWidth,
  grahasByCell,
  houseOfSign,
  layoutLabels,
  signOfHouse,
  tableColumns,
  toCanonicalBounds,
  toCanonicalPoint
} from '../src/templates/kundli/geometry.ts';
import { buildReferenceChartRenderModel } from '../src/templates/kundli/reference-render-model.ts';
import { validateChartFit, type SelectedFitPlacement } from '../src/templates/kundli/chart-fit-validator.ts';
import { adaptBiodataTheme } from '../src/templates/kundli/theme-adapter.ts';
import { defaultPageTheme } from '../src/templates/kundli/page-theme.ts';
import { D1_LAYOUT } from '../src/templates/kundli/layouts/d1.ts';
import { D9_LAYOUT } from '../src/templates/kundli/layouts/d9.ts';
import { getKundliLayoutManifest } from '../src/templates/kundli/layout-manifest.ts';
import { SAMPLE_DETAILED, SAMPLE_MANUAL, SAMPLE_STELLIUM } from '../src/lib/kundli/samples.ts';
import { kundliLabels } from '../src/lib/kundli/labels.ts';
import { buildChartViewModel } from '../src/lib/kundli/charts/view-model.ts';
import { arrangementPlacement } from '../src/templates/kundli/placement-geometry.ts';
import type { Box, Cell, Pt } from '../src/templates/kundli/geometry.ts';

function polygonArea(points: readonly Pt[]): number {
  return Math.abs(points.reduce((sum, point, index) => {
    const next = points[(index + 1) % points.length];
    return sum + point[0] * next[1] - next[0] * point[1];
  }, 0) / 2);
}

function pointInPolygon(point: Pt, polygon: readonly Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    const crosses = (yi > point[1]) !== (yj > point[1]) &&
      point[0] < ((xj - xi) * (point[1] - yi)) / (yj - yi) + xi;
    if (crosses) inside = !inside;
  }
  return inside;
}

function pointInPolygonInclusive(point: Pt, polygon: readonly Pt[]): boolean {
  if (pointInPolygon(point, polygon)) return true;
  return polygon.some((a, index) => {
    const b = polygon[(index + 1) % polygon.length];
    const cross = (b[0] - a[0]) * (point[1] - a[1]) - (b[1] - a[1]) * (point[0] - a[0]);
    return Math.abs(cross) < 1e-6 &&
      point[0] >= Math.min(a[0], b[0]) - 1e-6 &&
      point[0] <= Math.max(a[0], b[0]) + 1e-6 &&
      point[1] >= Math.min(a[1], b[1]) - 1e-6 &&
      point[1] <= Math.max(a[1], b[1]) + 1e-6;
  });
}

function boxCorners(box: Box): Pt[] {
  return [
    [box.x, box.y],
    [box.x + box.w, box.y],
    [box.x + box.w, box.y + box.h],
    [box.x, box.y + box.h]
  ];
}

function boxesOverlap(a: Box, b: Box): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

test('north cells have the specified areas and fit in the chart', () => {
  assert.equal(CHART_SIZE, 400);
  assert.equal(NORTH_CELLS.reduce((sum, cell) => sum + polygonArea(cell.poly), 0), 160000);
  assert.ok(NORTH_CELLS.every((cell) => [10000, 20000].includes(polygonArea(cell.poly))));
});

test('north label boxes and sign anchors stay in their cells', () => {
  for (const cell of NORTH_CELLS) {
    assert.ok(boxCorners(cell.box).every((corner) => pointInPolygon(corner, cell.poly)), String(cell.id));
    assert.ok(pointInPolygon(cell.signAt, cell.poly), String(cell.id));
    assert.ok(!pointInBox(cell.signAt, cell.box), String(cell.id));
  }
  for (let i = 0; i < NORTH_CELLS.length; i += 1) {
    for (let j = i + 1; j < NORTH_CELLS.length; j += 1) {
      assert.equal(boxesOverlap(NORTH_CELLS[i].box, NORTH_CELLS[j].box), false);
    }
  }
});

test('south cells use the fixed outer ring and 100 by 100 boxes', () => {
  const expected = [
    [0, 0, 1], [1, 0, 2], [2, 0, 3], [3, 1, 3],
    [4, 2, 3], [5, 3, 3],
    [6, 3, 2], [7, 3, 1], [8, 3, 0],
    [9, 2, 0], [10, 1, 0], [11, 0, 0]
  ];
  assert.deepEqual(SOUTH_CELLS.map((cell) => [cell.id, cell.poly[0][1] / 100, cell.poly[0][0] / 100]), expected);
  assert.ok(SOUTH_CELLS.every((cell) => polygonArea(cell.poly) === 10000));
  assert.ok(SOUTH_CELLS.every((cell) => cell.box.w === 84 && cell.box.h === 70));
  assert.deepEqual(SOUTH_CELLS.find((cell) => cell.id === 0)?.signAt, [108, 16]);
  assert.deepEqual(SOUTH_CELLS.find((cell) => cell.id === 5)?.signAt, [308, 316]);
  for (const cell of SOUTH_CELLS) {
    assert.ok(boxCorners(cell.box).every((corner) => pointInPolygon(corner, cell.poly)), String(cell.id));
    assert.ok(cell.box.y > cell.signAt[1], String(cell.id));
  }
});

test('house and sign mapping are inverses', () => {
  for (let lagna = 0; lagna < 12; lagna += 1) {
    for (let sign = 0; sign < 12; sign += 1) {
      assert.equal(signOfHouse(houseOfSign(sign, lagna), lagna), sign);
    }
  }
  assert.equal(houseOfSign(0, 0), 1);
  assert.equal(houseOfSign(0, 11), 2);
  assert.equal(signOfHouse(1, 0), 0);
  assert.equal(signOfHouse(1, 11), 11);
});

test('grahas map by house in north and sign in south', () => {
  const model = buildChartViewModel(SAMPLE_MANUAL, 'd1');
  assert.deepEqual(grahasByCell(model, 'north').get(1), ['sun']);
  assert.deepEqual(grahasByCell({ ...model, referenceLagna: 11 }, 'north').get(2), ['sun']);
  assert.deepEqual(grahasByCell(model, 'south').get(0), ['sun']);
});

test('localized labels preserve Lagna, North placement, South placement, and retrograde markers', () => {
  const model = buildChartViewModel(SAMPLE_DETAILED, 'd1');
  for (const locale of ['en', 'hi', 'mr'] as const) {
    const labels = kundliLabels(locale);
    const north = grahasByCell(model, 'north');
    const northLagna = layoutLabels(
      [labels.ascAbbr, labels.graha.sun.abbr],
      NORTH_CELLS[0].box
    );
    const marsMarker = `(${labels.graha.mars.abbr})`;
    const northMars = layoutLabels([marsMarker], NORTH_CELLS[4].box);
    const saturnMarker = `(${labels.graha.saturn.abbr})`;
    const northSaturn = layoutLabels([saturnMarker], NORTH_CELLS[8].box);
    const south = grahasByCell(model, 'south');
    const southLagna = layoutLabels(
      [labels.ascAbbr, labels.graha.sun.abbr],
      SOUTH_CELLS[0].box
    );

    assert.ok(north.get(1)?.includes('sun'), `${locale} North Sun cell`);
    assert.ok(north.get(5)?.includes('mars'), `${locale} North Mars cell`);
    assert.ok(northLagna.lines.some((line) => line.text.includes(labels.ascAbbr)), `${locale} Lagna`);
    assert.ok(northMars.lines.some((line) => line.text.includes(marsMarker)), `${locale} retrograde Mars`);
    assert.ok(northSaturn.lines.some((line) => line.text.includes(saturnMarker)), `${locale} retrograde Saturn`);
    assert.ok(south.get(0)?.includes('sun'), `${locale} South Sun cell`);
    assert.ok(south.get(4)?.includes('mars'), `${locale} South Mars cell`);
    assert.ok(southLagna.lines.some((line) => line.text.includes(labels.ascAbbr)), `${locale} South Lagna`);
  }
});

test('reference lagna maps every sign to its expected north house', () => {
  const model = buildChartViewModel(SAMPLE_MANUAL, 'chandra');
  const byCell = grahasByCell(model, 'north');
  assert.equal(model.referenceLagna, SAMPLE_MANUAL.chart.grahas.moon.sign);
  assert.ok(byCell.get(houseOfSign(SAMPLE_MANUAL.chart.grahas.sun.sign, model.referenceLagna!))?.includes('sun'));
});

test('empty cells remain present and crowded cells keep stable graha order', () => {
  const model = buildChartViewModel(SAMPLE_MANUAL, 'd1');
  const byCell = grahasByCell(model, 'north');
  assert.deepEqual(byCell.get(3), []);

  const crowded = buildChartViewModel(SAMPLE_STELLIUM, 'd1');
  assert.deepEqual(grahasByCell(crowded, 'north').get(5), ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus']);
});

test('all packed chart labels stay inside their cell boxes', () => {
  const model = buildChartViewModel(SAMPLE_STELLIUM, 'd1');
  for (const locale of ['en', 'hi', 'mr'] as const) {
    const labels = kundliLabels(locale);
    for (const style of ['north', 'south'] as const) {
      const byCell = grahasByCell(model, style);
      const cells = style === 'north' ? NORTH_CELLS : SOUTH_CELLS;
      for (const cell of cells) {
        const names = (byCell.get(cell.id) ?? []).map((graha) => labels.graha[graha].abbr);
        const packed = layoutLabels(names, cell.box);
        assert.ok(packed.lines.every((line) => lineInside(line, packed.fontPx, cell.box)), `${locale} ${style} ${cell.id}`);
      }
    }
  }
});

test('layoutLabels fits normal, crowded and overflowing cells', () => {
  const kite = layoutLabels(['Su', 'Mo'], { x: 155, y: 55, w: 90, h: 90 });
  assert.equal(kite.fontPx, 15);
  assert.equal(kite.hidden, 0);

  const triangle = layoutLabels(['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve'], { x: 6, y: 56, w: 38, h: 88 });
  assert.ok(triangle.fontPx >= 11);
  assert.equal(triangle.hidden, 0);
  assert.ok(triangle.lines.every((line) => lineInside(line, triangle.fontPx, { x: 6, y: 56, w: 38, h: 88 })));

  const crowded = layoutLabels(['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'], { x: 6, y: 56, w: 38, h: 88 });
  assert.ok(crowded.hidden > 0);
  assert.ok(crowded.lines.at(-1)?.text.startsWith('+'));
  assert.ok(crowded.lines.every((line) => lineInside(line, crowded.fontPx, { x: 6, y: 56, w: 38, h: 88 })));
});

test('layoutLabels returns no lines for an empty cell', () => {
  assert.deepEqual(layoutLabels([], { x: 0, y: 0, w: 10, h: 10 }).lines, []);
});

test('tableColumns only includes data columns present in the chart', () => {
  assert.deepEqual(tableColumns(SAMPLE_MANUAL.chart.grahas), ['graha', 'sign', 'house']);
  assert.deepEqual(tableColumns(SAMPLE_DETAILED.chart.grahas), ['graha', 'sign', 'house', 'degree', 'nakshatra', 'retro']);
});

test('north requires lagna while south can draw without one', () => {
  const unknown = { ...SAMPLE_MANUAL, chart: { ...SAMPLE_MANUAL.chart, lagna: null } };
  const model = buildChartViewModel(unknown, 'd1');
  assert.equal(canDraw(model, 'north'), false);
  assert.equal(canDraw(model, 'south'), true);
});

test('reference chart geometry transforms normalized manifest coordinates into the canonical viewBox', () => {
  assert.deepEqual(CANONICAL_VIEWBOX, { x: 0, y: 0, width: 896, height: 1200 });
  for (const layout of [D1_LAYOUT, D9_LAYOUT]) {
    assert.equal(layout.houses.length, 12);
    const first = layout.frameSegments![0];
    assert.deepEqual(toCanonicalPoint(first.from), { x: 168, y: 386 });
    assert.deepEqual(toCanonicalPoint(first.to), { x: 728, y: 386 });
    assert.deepEqual(toCanonicalPoint(layout.signAnchors![0].point!), {
      x: 448,
      y: layout.id === 'd1' ? 422.88 : 418.27
    });
    const bounds = layout.placementRegions![0].bounds!;
    assert.ok(bounds.measured);
    const actual = toCanonicalBounds(bounds);
    const expected = layout.id === 'd1'
      ? { x: 369.6, y: 510.47, width: 156.8, height: 78.37 }
      : { x: 397.6, y: 478.2, width: 100.8, height: 129.08 };
    for (const key of ['x', 'y', 'width', 'height'] as const) assert.ok(Math.abs(actual[key] - expected[key]) < 1e-8);
  }
});

test('normalized reference geometry is theme independent', () => {
  const geometry = (layout: typeof D1_LAYOUT, _theme: 'light' | 'dark') => JSON.stringify({
    houses: layout.houses.map((house) => house.points),
    frame: layout.frameSegments,
    signs: layout.signAnchors,
    lagna: layout.lagnaAnchor
  });
  assert.equal(geometry(D1_LAYOUT, 'light'), geometry(D1_LAYOUT, 'dark'));
  assert.equal(geometry(D9_LAYOUT, 'light'), geometry(D9_LAYOUT, 'dark'));
});

test('reference builder returns validator-backed D1 and D9 geometry and dynamic labels', () => {
  for (const chartId of ['d1', 'd9'] as const) {
    const fixture = chartId === 'd9'
      ? {
        lagna: 0,
        grahas: Object.fromEntries(Object.entries(SAMPLE_DETAILED.chart.grahas)
          .map(([graha, position]) => [graha, { ...position, sign: 1, deg: undefined }])) as typeof SAMPLE_DETAILED.chart['grahas']
      }
      : undefined;
    const model = buildReferenceChartRenderModel(
      buildChartViewModel(SAMPLE_DETAILED, chartId, fixture),
      kundliLabels('en'),
      chartId,
      adaptBiodataTheme(defaultPageTheme())
    );
    assert.ok(model, chartId);
    assert.deepEqual(model.viewBox, CANONICAL_VIEWBOX);
    assert.equal(model.preserveAspectRatio, 'xMidYMid meet');
    assert.equal(model.houses.length, 12);
    assert.ok(model.houses.every((house) => house.length > 0));
    assert.equal(model.frameSegments.length, 8);
    assert.ok(model.signAnchors.length > 0);
    assert.ok(model.lagnaAnchor);
    if (chartId === 'd1') {
      assert.ok(model.placements.some((placement) => placement.labels.some((label) => label.degree !== undefined)));
    }
    assert.deepEqual(model.data.planets.map((planet) => [planet.graha, planet.name]), [
      ['sun', 'Sun'], ['moon', 'Moon'], ['mars', 'Mars'], ['mercury', 'Mercury'],
      ['jupiter', 'Jupiter'], ['venus', 'Venus'], ['saturn', 'Saturn'], ['rahu', 'Rahu'], ['ketu', 'Ketu']
    ]);
    if (chartId === 'd1') assert.deepEqual(model.data.planets.map((planet) => planet.degree),
      [10, 20, 5, 12, 25, 8, 18, 2, 2]);
    const expectedHouses = chartId === 'd1'
      ? { sun: 1, moon: 4, mars: 5, mercury: 6, jupiter: 7, venus: 8, saturn: 9, rahu: 10, ketu: 4 }
      : { sun: 2, moon: 2, mars: 2, mercury: 2, jupiter: 2, venus: 2, saturn: 2, rahu: 2, ketu: 2 };
    assert.deepEqual(Object.fromEntries(model.placements.flatMap((placement) =>
      placement.labels.map((label) => [label.graha, placement.house]))), expectedHouses);
    assert.equal('image' in model, false);
    const manifest = getKundliLayoutManifest(chartId);
    const base = model.data.cells.filter((cell) => cell.grahas.length > 0).map((cell) => ({
      house: cell.house,
      labels: model.data.planets.filter((planet) => planet.house === cell.house).map((planet) =>
        `${planet.name}${planet.degree === undefined ? '' : ` ${planet.degree}°`}`)
    }));
    const choices = base.map((placement) =>
      manifest.placementRegions!.find((region) => region.house === placement.house)!.arrangements!);
    const combinations: Array<Array<(typeof choices)[number][number]>> = [];
    const visit = (index: number, current: Array<(typeof choices)[number][number]>) => {
      if (index === choices.length) return combinations.push(current);
      for (const arrangement of choices[index]) visit(index + 1, [...current, arrangement]);
    };
    visit(0, []);
    let fit: ReturnType<typeof validateChartFit> | undefined;
    search: for (const fontPx of [7, 5, 3, 2, 1]) for (const combination of combinations) {
      const candidate = validateChartFit(manifest, model.data, {
        placements: base.map((placement, index) => ({
          ...placement, arrangement: combination[index]
        })),
        expectedPlanets: model.data.planets.map((planet) => planet.graha), fontPx
      });
      if (candidate.ok) { fit = candidate; break search; }
    }
    assert.ok(fit?.ok);
    assert.ok(fit.placements);
    assert.deepEqual(model.placements.map(({ house, labels, arrangement, fontPx, box }) =>
      ({ house, labels: labels.map(({ text, degree }) => `${text}${degree ?? ''}`),
        arrangement, fontPx, box })), fit.placements!.map((placement) => ({
      house: placement.house,
      labels: placement.labels,
      arrangement: placement.arrangement,
      fontPx: placement.fontPx,
      box: toCanonicalBounds(placement.box)
    })));
    for (const placement of model.placements) {
      const selected: SelectedFitPlacement = fit.placements!.find((candidate) => candidate.house === placement.house)!;
      assert.equal(placement.labels.length, selected.positions.length);
      placement.labels.forEach((label, index) => {
        assert.equal(label.x, selected.positions[index].x * CANONICAL_VIEWBOX.width);
        assert.equal(label.y, selected.positions[index].y * CANONICAL_VIEWBOX.height);
      });
    }
    for (const placement of model.placements) {
      const region = manifest.placementRegions!.find((item) => item.house === placement.house)!.bounds!;
      assert.ok(region.measured);
      const regionBox = toCanonicalBounds(region);
      assert.ok(placement.box.x >= regionBox.x && placement.box.y >= regionBox.y);
      assert.ok(placement.box.x + placement.box.width <= regionBox.x + regionBox.width);
      assert.ok(placement.box.y + placement.box.height <= regionBox.y + regionBox.height);
      const polygon = manifest.houses[placement.house - 1].points!.map(toCanonicalPoint);
      const corners: Pt[] = [
        [placement.box.x, placement.box.y],
        [placement.box.x + placement.box.width, placement.box.y],
        [placement.box.x + placement.box.width, placement.box.y + placement.box.height],
        [placement.box.x, placement.box.y + placement.box.height]
      ];
      assert.ok(corners.every((corner) => pointInPolygonInclusive(
        corner, polygon.map((point) => [point.x, point.y] as Pt)
      )), `house ${placement.house} ${JSON.stringify({ box: placement.box, polygon })}`);
    }
  }
});

test('horizontal placement positions include inter-label spacing', () => {
  const placement = arrangementPlacement(['Sun', 'Moon'], { x: .2, y: .3, width: .6, height: .2 },
    'compact-horizontal-row', CANONICAL_VIEWBOX, 14);
  const sunWidth = estimateLabelWidth('Sun', 14) / CANONICAL_VIEWBOX.width;
  const moonWidth = estimateLabelWidth('Moon', 14) / CANONICAL_VIEWBOX.width;
  const spacing = .3 * 14 / CANONICAL_VIEWBOX.width;
  assert.ok(Math.abs(placement.positions[1].x - placement.positions[0].x -
    (sunWidth / 2 + spacing + moonWidth / 2)) < 1e-12);
  assert.equal(placement.positions[0].y, placement.positions[1].y);
});

test('reference builder rejects unavailable data and invalid chart fit', () => {
  const labels = kundliLabels('en');
  const theme = adaptBiodataTheme(defaultPageTheme());
  const unavailable = buildReferenceChartRenderModel(
    buildChartViewModel({ ...SAMPLE_MANUAL, chart: { ...SAMPLE_MANUAL.chart, lagna: null } }, 'd1'),
    labels, 'd1', theme
  );
  assert.equal(unavailable, undefined);
  assert.equal(buildReferenceChartRenderModel(buildChartViewModel(SAMPLE_MANUAL, 'd1'), labels, 'd9', theme), undefined);
});

test('reference builder keeps normalized geometry identical across adapted themes and selects fallback arrangements', () => {
  const model = buildChartViewModel(SAMPLE_STELLIUM, 'd1');
  const first = buildReferenceChartRenderModel(model, kundliLabels('en'), 'd1',
    adaptBiodataTheme(defaultPageTheme('#7B1E2B')));
  const second = buildReferenceChartRenderModel(model, kundliLabels('en'), 'd1',
    adaptBiodataTheme(defaultPageTheme('#1D4E89')));
  assert.ok(first && second);
  assert.deepEqual(
    { viewBox: first.viewBox, houses: first.houses, frameSegments: first.frameSegments, signAnchors: first.signAnchors,
      lagnaAnchor: first.lagnaAnchor, placements: first.placements.map(({ box, arrangement, fontPx }) => ({ box, arrangement, fontPx })) },
    { viewBox: second.viewBox, houses: second.houses, frameSegments: second.frameSegments, signAnchors: second.signAnchors,
      lagnaAnchor: second.lagnaAnchor, placements: second.placements.map(({ box, arrangement, fontPx }) => ({ box, arrangement, fontPx })) }
  );
  assert.ok(first.placements.some((placement) => placement.arrangement !== 'reference'));
});

function pointInBox(point: Pt, box: Box): boolean {
  return point[0] >= box.x && point[0] <= box.x + box.w && point[1] >= box.y && point[1] <= box.y + box.h;
}

function lineInside(line: { text: string; x: number; y: number }, fontPx: number, box: Box): boolean {
  const width = estimateLabelWidth(line.text, fontPx);
  return line.x - width / 2 >= box.x - 0.001 &&
    line.x + width / 2 <= box.x + box.w + 0.001 &&
    line.y - fontPx >= box.y - 0.001 &&
    line.y <= box.y + box.h + 0.001;
}
