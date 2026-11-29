import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyBiodata } from '../src/lib/biodata.ts';
import { SAMPLE_MANUAL } from '../src/lib/kundli/samples.ts';
import { TEMPLATES, templateBySlug } from '../src/templates/catalog.ts';
import { REFERENCE_CHART_KINDS } from '../src/lib/kundli/charts/types.ts';
import { KUNDLI_ADDON_PAISE, documentPlan, priceFor } from '../src/templates/document.ts';

const biodata = (slug: string) => emptyBiodata(slug, 'en');
const withKundli = (slug: string) => ({
  ...biodata(slug),
  kundli: structuredClone(SAMPLE_MANUAL)
});

function deepFreeze<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value as Record<string, unknown>)) deepFreeze(child);
  }
  return value;
}

test('a one-page template without a kundli is a single biodata page', () => {
  const def = templateBySlug('kumkum')!;
  assert.deepEqual(documentPlan(def, biodata(def.slug)), [{ kind: 'biodata', index: 0 }]);
});

test('Ganesh Mangal without a kundli is two biodata pages', () => {
  const def = templateBySlug('ganesh-mangal')!;
  assert.deepEqual(documentPlan(def, biodata(def.slug)), [
    { kind: 'biodata', index: 0 },
    { kind: 'biodata', index: 1 }
  ]);
});

test('a kundli adds reference chart pages in stable order', () => {
  const onePage = templateBySlug('kumkum')!;
  const twoPages = templateBySlug('ganesh-mangal')!;
  assert.deepEqual(documentPlan(onePage, withKundli(onePage.slug)), [
    { kind: 'biodata', index: 0 },
    ...REFERENCE_CHART_KINDS.map((chartKind) => ({ kind: 'kundli' as const, chartKind }))
  ]);
  assert.equal(documentPlan(twoPages, withKundli(twoPages.slug)).at(-1)?.kind, 'kundli');
  assert.equal(documentPlan(twoPages, withKundli(twoPages.slug)).length, 2 + REFERENCE_CHART_KINDS.length);
});

test('every template without a kundli has its base biodata pages only', () => {
  for (const def of TEMPLATES) {
    assert.deepEqual(
      documentPlan(def, biodata(def.slug)),
      Array.from({ length: def.pages }, (_, index) => ({ kind: 'biodata', index }))
    );
  }
});

test('prices preserve catalogue price and add the kundli amount', () => {
  assert.equal(KUNDLI_ADDON_PAISE % 100, 0);
  assert.equal(KUNDLI_ADDON_PAISE, 2900);

  for (const def of TEMPLATES) {
    assert.equal(priceFor(def, biodata(def.slug)), def.pricePaise);
    assert.equal(priceFor(def, withKundli(def.slug)), def.pricePaise + KUNDLI_ADDON_PAISE);
  }
});

test('documentPlan and priceFor do not mutate their inputs', () => {
  const def = deepFreeze({ ...templateBySlug('kumkum')! });
  const data = deepFreeze(withKundli(def.slug));
  assert.doesNotThrow(() => documentPlan(def, data));
  assert.doesNotThrow(() => priceFor(def, data));
});
