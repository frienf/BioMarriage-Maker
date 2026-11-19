import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyBiodata } from '../src/lib/biodata.ts';
import * as gallery from '../src/templates/gallery-sample.ts';

test('gallery portrait does not mutate or populate a customer draft', () => {
  const draft = emptyBiodata('saral', 'en');
  const preview = gallery.withGalleryPhoto(draft);
  assert.equal(draft.photo.src, '');
  assert.match(preview.photo.src, /^\/samples\/.+\.jpg$/);
  assert.notEqual(preview.photo, draft.photo);
});
