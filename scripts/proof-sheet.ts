/**
 * Prints every template to one PDF each, with fictional sample details.
 *
 * This is the proof sheet: take it to a real inkjet and a real laser before
 * launch. Screen colour is not ink, and a watermark that looks right here can
 * still come out blank on paper.
 *
 *   npm run dev            (in another terminal)
 *   node --experimental-strip-types scripts/proof-sheet.ts
 */
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import { TEMPLATES, templateBySlug } from '../src/templates/catalog.ts';
import { CHART_KINDS } from '../src/lib/kundli/charts/types.ts';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const outDir = path.resolve('proofs');
await mkdir(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage();
let made = 0;
let kundliMade = 0;
let kundliCases = 0;
const rasterised: string[] = [];
const legacySlugs = ['t2-green-lotus', 't3-murugan-vel'];
const catalogue = [
  ...TEMPLATES,
  ...legacySlugs.map((slug) => templateBySlug(slug)).filter((def): def is NonNullable<typeof def> => def !== undefined)
];

function pageCount(pdf: Buffer): number {
  return pdf.toString('latin1').match(/\/Type\s+\/Page\b/g)?.length ?? 0;
}

async function printPdf(url: string, output: string): Promise<Buffer | null> {
  await page.setViewportSize({ width: 794, height: 1123 });
  await page.emulateMedia({ media: 'print' });
  const res = await page.goto(url, { waitUntil: 'networkidle', timeout: 30_000 });
  if (!res?.ok()) return null;
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 15_000 });
  return page.pdf({
    path: output,
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true,
    margin: { top: '0', right: '0', bottom: '0', left: '0' }
  });
}

function checkRaster(tpl: (typeof TEMPLATES)[number], pdf: Buffer, label: string) {
  if (tpl.layout === 'devotional' || tpl.layout === 'chitra') {
    const imgs = page.evaluate(() => document.images.length);
    return imgs.then((count) => {
      const rasters = pdf.toString('latin1').split('/Subtype /Image').length - 1;
      if (rasters > 2 * count) rasterised.push(`${label} (${rasters} images, ${count} <img>)`);
    });
  }
  return Promise.resolve();
}

for (const tpl of catalogue) {
  const lang = tpl.docLocales[0];
  const url = `${origin}/print/sample/${tpl.slug}?lang=${lang}`;
  const pdf = await printPdf(url, path.join(outDir, `${tpl.slug}.pdf`));
  if (!pdf) {
    console.error(`${tpl.slug}: print page returned no response`);
    continue;
  }
  made += 1;
  console.log(`${tpl.slug} -> proofs/${tpl.slug}.pdf`);

  // Chromium prints an SVG <pattern> fill as a low-resolution bitmap, which comes
  // out soft next to vector text. The devotional frame is drawn as plain vector
  // elements for that reason; this fails if a raster creeps back in. Each real
  // <img> may bring two image objects (the picture and its alpha mask). A chitra
  // frame is an <img> by design, so the same rule holds it to its images.
  // Not Paramparik: its jhalar strip is still a <pattern> (known).
  await checkRaster(tpl, pdf, tpl.slug);

  for (const chart of CHART_KINDS) {
    const variant = chart === 'dasha' ? 'dasha' : 'north';
    const label = `${tpl.slug}.kundli.${chart}`;
    const kundliUrl = `${origin}/print/sample-kundli/${variant}?lang=${lang}&theme=${tpl.slug}&chart=${chart}`;
    const kundliPdf = await printPdf(kundliUrl, path.join(outDir, `${label}.pdf`));
    if (!kundliPdf) {
      console.error(`${label}: Kundli print page returned no response`);
      continue;
    }
    kundliCases += 1;
    const fixtureMarker = await page.evaluate(() => Boolean(document.querySelector('[data-fixture-marker]')));
    const designOnly = chart === 'd2' || chart === 'd3' || chart === 'd4' || chart === 'd7' ||
      chart === 'd9' || chart === 'd10' || chart === 'dasha';
    if (fixtureMarker !== designOnly) {
      console.error(`${label}: fixture marker provenance mismatch`);
      continue;
    }
    if (pageCount(kundliPdf) !== 1) {
      console.error(`${label}: Kundli PDF has ${pageCount(kundliPdf)} pages; expected 1`);
      continue;
    }
    kundliMade += 1;
    await checkRaster(tpl, kundliPdf, label);
    console.log(`${label} -> proofs/${label}.pdf`);
  }
}

await browser.close();
console.log(`\n${made} normal and ${kundliMade}/${kundliCases} Kundli cases of ${catalogue.length} templates printed into ${outDir}`);
if (rasterised.length) console.error(`Rasterised ornaments in: ${rasterised.join(', ')}`);
process.exit(made === catalogue.length && kundliMade === catalogue.length * CHART_KINDS.length && !rasterised.length ? 0 : 1);
