/**
 * Compare the current renderer with the previous network-idle wait using only
 * fictional sample pages. The sample route must be enabled on the target server.
 *
 *   $env:CHITRA_SAMPLE_ORIGIN = 'http://127.0.0.1:3000'
 *   node --experimental-strip-types scripts/benchmark-chitra-pdf.ts
 *
 * For production measurements, use an isolated production build with a
 * localhost-only sample fixture. Never enable that fixture in a live deployment.
 */
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { performance } from 'node:perf_hooks';
import { chromium } from 'playwright';
import { renderOrderPdf } from '../src/lib/pdf.ts';

const cases = [
  { slug: 'vinayak', locale: 'en' },
  { slug: 'kanha', locale: 'hi' },
  { slug: 'annapurna', locale: 'mr' }
];
const sampleOrigin = process.env.CHITRA_SAMPLE_ORIGIN ?? 'http://127.0.0.1:3000';
const server = createServer((request, response) => {
  const slug = new URL(request.url ?? '/', 'http://localhost').pathname.split('/').at(-1);
  const item = cases.find((entry) => entry.slug === slug);
  if (!item) return response.writeHead(404).end();
  const destination = new URL(`/print/sample/${item.slug}`, sampleOrigin);
  destination.searchParams.set('lang', item.locale);
  destination.searchParams.set('galleryPhoto', '1');
  response.writeHead(302, { Location: destination.href }).end();
});

await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
const address = server.address();
assert.ok(address && typeof address !== 'string');
const origin = `http://127.0.0.1:${address.port}`;
const previousOrigin = process.env.APP_ORIGIN;
process.env.APP_ORIGIN = origin;

async function baseline(slug: string): Promise<Buffer> {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const response = await page.goto(`${origin}/print/${slug}?revision=0`, { waitUntil: 'networkidle', timeout: 30000 });
    assert.ok(response?.ok(), `sample page returned ${response?.status() ?? 'no response'}`);
    await page.waitForSelector('[data-print-ready=true]', { state: 'attached', timeout: 15000 });
    return await page.pdf({
      format: 'A4', printBackground: true, preferCSSPageSize: true,
      margin: { top: '0', right: '0', bottom: '0', left: '0' }
    });
  } finally {
    await browser.close();
  }
}

try {
  const results: Array<{ slug: string; mode: string; ms: number; bytes: number }> = [];
  for (const { slug } of cases) {
    for (let i = 0; i < 4; i++) {
      for (const mode of (i % 2 ? ['optimized', 'baseline'] : ['baseline', 'optimized'])) {
        const start = performance.now();
        const pdf = mode === 'baseline' ? await baseline(slug) : await renderOrderPdf(slug, 0);
        const ms = Math.round(performance.now() - start);
        assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
        if (i > 0) results.push({ slug, mode, ms, bytes: pdf.length });
      }
    }
  }
  for (const mode of ['baseline', 'optimized']) {
    const times = results.filter((result) => result.mode === mode).map((result) => result.ms).sort((a, b) => a - b);
    console.log(JSON.stringify({ mode, medianMs: times[Math.floor(times.length / 2)], results: results.filter((result) => result.mode === mode) }));
  }
} finally {
  server.closeAllConnections();
  await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  if (previousOrigin === undefined) delete process.env.APP_ORIGIN;
  else process.env.APP_ORIGIN = previousOrigin;
}
