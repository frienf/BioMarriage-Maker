import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage();
const r = await p.goto('http://localhost:3000/print/sample/t2-green-lotus?lang=en', { waitUntil: 'domcontentloaded', timeout: 60000 });
console.log('status', r && r.status());
await p.waitForTimeout(3000);
console.log('ready', await p.locator('[data-print-ready="true"]').count());
console.log('title', await p.title());
await b.close();
