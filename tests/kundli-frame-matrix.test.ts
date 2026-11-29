import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHART_FIXTURES } from '../src/lib/kundli/charts/fixtures.ts';
import { CHART_KINDS, DIVISIONAL_CHART_KINDS } from '../src/lib/kundli/charts/types.ts';
import { buildChartViewModel } from '../src/lib/kundli/charts/view-model.ts';
import { hasFixtureData } from '../src/lib/kundli/render-props.ts';
import { SAMPLE_MANUAL } from '../src/lib/kundli/samples.ts';
import { chartProofProps } from '../src/app/print/sample/proof-props.ts';
import { NORTH_CELLS, SOUTH_CELLS, CHART_SIZE } from '../src/templates/kundli/geometry.ts';
import { chartPageLayout } from '../src/templates/kundli/chart-layout.ts';
import { pageThemeFor } from '../src/templates/kundli/page-theme.ts';
import { TEMPLATES, templateBySlug } from '../src/templates/catalog.ts';

const legacySlugs = ['t2-green-lotus', 't3-murugan-vel'];
const definitions = [
  ...TEMPLATES,
  ...legacySlugs.map((slug) => templateBySlug(slug)).filter((def): def is NonNullable<typeof def> => def !== undefined)
];

test('every catalogue frame supports every chart kind without moving chart geometry', () => {
  const northGeometry = JSON.stringify(NORTH_CELLS);
  const southGeometry = JSON.stringify(SOUTH_CELLS);

  for (const def of definitions) {
    const theme = pageThemeFor(def);
    assert.match(theme.paper, /^#[\da-f]{6}$/i, `${def.slug} paper`);
    assert.match(theme.ink, /^#[\da-f]{6}$/i, `${def.slug} ink`);
    assert.match(theme.accent, /^#[\da-f]{6}$/i, `${def.slug} accent`);
    assert.match(theme.rule, /^#[\da-f]{6}$/i, `${def.slug} rule`);
    assert.ok(theme.head && theme.body, `${def.slug} typography`);
    assert.ok(['plain', 'rule', 'devotional', 'artwork'].includes(theme.frame.kind), `${def.slug} frame kind`);
    assert.ok(theme.frame.padding.trim(), `${def.slug} frame padding`);
    if (theme.frame.kind === 'artwork') assert.match(theme.frame.artworkSrc, /^\/(?:frames|Design Template)\//, `${def.slug} artwork token`);
    if (theme.frame.kind === 'devotional') assert.ok(theme.frame.motif, `${def.slug} devotional token`);
    assert.ok(chartPageLayout(theme.frame).overflow <= 0, `${def.slug} chart page overflow`);

    for (const kind of CHART_KINDS) {
      assert.ok(CHART_KINDS.includes(kind), `${def.slug}/${kind} accepted chart kind`);
      const props = chartProofProps(kind);
      const designOnly = DIVISIONAL_CHART_KINDS.includes(kind as typeof DIVISIONAL_CHART_KINDS[number]) || kind === 'dasha';
      assert.equal(hasFixtureData(props), designOnly, `${def.slug}/${kind} fixture provenance`);
      if (DIVISIONAL_CHART_KINDS.includes(kind as typeof DIVISIONAL_CHART_KINDS[number])) {
        const divisionalKind = kind as typeof DIVISIONAL_CHART_KINDS[number];
        assert.strictEqual(props.chartFixture, CHART_FIXTURES[divisionalKind].chart);
        assert.equal(buildChartViewModel(SAMPLE_MANUAL, divisionalKind, props.chartFixture).status, 'available');
      }
    }
  }

  assert.equal(CHART_SIZE, 400);
  assert.equal(JSON.stringify(NORTH_CELLS), northGeometry);
  assert.equal(JSON.stringify(SOUTH_CELLS), southGeometry);
});
