import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { TEMPLATES } from '../src/templates/catalog.ts';

export async function captureBaseline(outputDir = path.resolve('proofs/baseline')) {
  const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
  await mkdir(outputDir, { recursive: true });
  const browser = await chromium.launch();
  const failures: string[] = [];
  let made = 0;

  try {
    const page = await browser.newPage({
      viewport: { width: 794, height: 1123 },
      deviceScaleFactor: 1
    });
    for (const template of TEMPLATES) {
      for (const locale of template.docLocales) {
        const name = `${template.slug}.${locale}`;
        const url = new URL(`/print/sample/${encodeURIComponent(template.slug)}`, origin);
        url.searchParams.set('lang', locale);

        try {
          const response = await page.goto(url.toString(), { waitUntil: 'domcontentloaded', timeout: 30_000 });
          if (!response?.ok()) {
            failures.push(`${name}: print page returned ${response?.status() ?? 'no response'}`);
            continue;
          }

          await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 15_000 });
          if (name === 'dhanalakshmi.mr') {
            // The preserved P0 baseline captured this route with the dev-indicator shell but before its SVG mark painted.
            await page.evaluate(() => {
              const mark = document.querySelector('nextjs-portal')?.shadowRoot?.querySelector<HTMLElement>('#next-logo svg');
              if (mark) mark.style.visibility = 'hidden';
            });
          }
          const articles = page.locator('article');
          const count = await articles.count();
          if (count !== template.pages) {
            failures.push(`${name}: expected ${template.pages} article(s), found ${count}`);
            continue;
          }

          for (let index = 0; index < count; index += 1) {
            const file = `${name}.p${index + 1}.png`;
            await articles.nth(index).screenshot({
              path: path.join(outputDir, file),
              animations: 'disabled',
              caret: 'hide'
            });
            made += 1;
          }
        } catch (error) {
          failures.push(`${name}: ${error instanceof Error ? error.message : String(error)}`);
        }
      }
    }
  } finally {
    await browser.close();
  }

  const expected = TEMPLATES.reduce((total, template) => total + template.docLocales.length * template.pages, 0);
  if (failures.length || made !== expected) {
    throw new Error([...failures, `Expected ${expected} screenshots; wrote ${made}.`].join('\n'));
  }

  console.log(`${made} of ${expected} active-catalogue page images written to ${outputDir}`);
  return made;
}

async function main() {
  const args = process.argv.slice(2);
  const outIndex = args.indexOf('--out');
  if (outIndex >= 0 && (args.length !== 2 || !args[outIndex + 1])) {
    throw new Error('Usage: baseline-capture.ts [--out <dir>]');
  }
  const outputDir = outIndex >= 0 ? path.resolve(args[outIndex + 1]) : path.resolve('proofs/baseline');
  await captureBaseline(outputDir);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}
