import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadPlanAEngine } from '../src/lib/kundli/client/load-engine.ts';

test('lazy loader deduplicates concurrent loads and returns a checked engine', async () => {
  const [first, second] = await Promise.all([
    loadPlanAEngine(),
    loadPlanAEngine()
  ]);

  assert.strictEqual(first, second);
  assert.equal(first.id, 'inhouse-ts-astronomy-engine');
  await first.selfCheck();
});

test('lazy loader stays on the browser-safe dynamic-import boundary', () => {
  const source = readFileSync('src/lib/kundli/client/load-engine.ts', 'utf8');

  assert.match(source, /import\(['"]\.\.\/engine\/ts\/engine\.ts['"]\)/);
  assert.doesNotMatch(source, /node:|server[\\/]orchestrator/);
});
