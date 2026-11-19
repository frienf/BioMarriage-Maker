import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHITRA_FRAMES } from '../src/templates/chitra-frames.ts';

test('photo openings use the measured artwork rather than the former placeholder positions', () => {
  const expected: Record<string, [number, number, number, number]> = {
    'sankat-mochan': [588, 165, 153, 197],
    'padma-shankha': [584, 55, 163, 212],
    gajalakshmi: [534, 130, 139, 184],
    gokul: [574, 62, 168, 168],
    kamadeva: [550, 81, 157, 218]
  };
  for (const [slug, coords] of Object.entries(expected)) {
    const { x, y, w, h } = CHITRA_FRAMES[slug].slot;
    assert.deepEqual([x, y, w, h], coords, slug);
  }
});

test('ornate photo openings cover their full measured interior', () => {
  const expected: Record<string, [number, number, number, number]> = {
    saraswati: [514, 111, 178, 246],
    trinetra: [554, 103, 165, 231],
    brahma: [559, 117, 150, 194]
  };
  for (const [slug, coords] of Object.entries(expected)) {
    const { x, y, w, h, shape } = CHITRA_FRAMES[slug].slot;
    assert.deepEqual([x, y, w, h], coords, slug);
    assert.equal(shape, 'path', slug);
  }
});
