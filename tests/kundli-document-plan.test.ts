import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyBiodata } from '../src/lib/biodata.ts';
import { SAMPLE_MANUAL } from '../src/lib/kundli/samples.ts';
import { REFERENCE_CHART_KINDS } from '../src/lib/kundli/charts/types.ts';
import { templateBySlug } from '../src/templates/catalog.ts';
import { documentPlan } from '../src/templates/document.ts';

test('a customer Kundli document appends only the 18 reference chart pages', () => {
  const def = templateBySlug('kumkum')!;
  const data = { ...emptyBiodata(def.slug, 'en'), kundli: SAMPLE_MANUAL };

  assert.deepEqual(
    documentPlan(def, data),
    [
      { kind: 'biodata', index: 0 },
       ...REFERENCE_CHART_KINDS.map((chartKind) => ({ kind: 'kundli' as const, chartKind }))
     ]
   );
   assert.equal(documentPlan(def, data).length, 1 + REFERENCE_CHART_KINDS.length);
});

test('a document without Kundli data keeps its biodata-only plan unchanged', () => {
  const def = templateBySlug('ganesh-mangal')!;

  assert.deepEqual(documentPlan(def, emptyBiodata(def.slug, 'en')), [
    { kind: 'biodata', index: 0 },
    { kind: 'biodata', index: 1 }
  ]);
});
