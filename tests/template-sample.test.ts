import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sampleFor } from '../src/templates/sample.ts';

test('template samples preserve the requested slug and document language', () => {
  for (const locale of ['en', 'hi', 'mr'] as const) {
    for (const slug of ['kumkum', 'parvati']) {
      const sample = sampleFor(slug, locale);
      assert.equal(sample.templateSlug, slug);
      assert.equal(sample.docLocale, locale);
      assert.ok(sample.fullName);
    }
  }
});

test('template samples do not share mutable nested data', () => {
  const first = sampleFor('kumkum', 'en');
  const second = sampleFor('kumkum', 'en');
  first.education[0].qualification = 'Changed';
  assert.notEqual(first.education[0].qualification, second.education[0].qualification);
});
