import sharp from 'sharp';
import path from 'node:path';
import { mkdir, readFile } from 'node:fs/promises';

const audit = process.argv[2];
const measurementsPath = path.join(audit, 'measurements.json');
const holderPath = process.argv[3];
const out = path.join(process.env.LOCALAPPDATA ?? process.cwd(), 'Temp', 'opencode', 'holder-contact');
await mkdir(out, { recursive: true });
const holderRows = JSON.parse(await readFile(holderPath, 'utf8'));
const holderBySlug = new Map(holderRows.map((row) => [row.slug, row]));
const slugs = holderRows.map((row) => row.slug);
const cells = [];
const pad = 48;
const size = 320;
for (const slug of slugs) {
  const row = holderBySlug.get(slug);
  const holder = row?.result?.[0]?.photos?.[0]?.holderRect;
  if (!holder) continue;
  const shot = path.join(audit, `${slug}.png`);
  try {
    const image = sharp(shot);
    const metadata = await image.metadata();
    const x = Math.max(0, Math.floor(holder.left - pad));
    const y = Math.max(0, Math.floor(holder.top - pad));
    const width = Math.min(metadata.width - x, holder.width + pad * 2);
    const height = Math.min(metadata.height - y, holder.height + pad * 2);
    const crop = await image.extract({ left: x, top: y, width, height }).resize(280, 280).png().toBuffer();
    cells.push({ slug, crop });
  } catch {}
}
function textSvg(slug) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="280" height="40"><rect width="280" height="40" fill="white"/><text x="10" y="28" font-family="Arial" font-size="18" font-weight="600" fill="#222">${slug}</text></svg>`);
}
for (let start = 0; start < cells.length; start += 12) {
  const group = cells.slice(start, start + 12);
  const composites = [];
  for (const [i, cell] of group.entries()) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = col * 300 + 10;
    const y = row * 340 + 10;
    composites.push({ input: cell.crop, left: x, top: y + 40 });
    composites.push({ input: await textSvg(cell.slug), left: x, top: y });
  }
  const rows = Math.ceil(group.length / 3);
  await sharp({ create: { width: 920, height: rows * 340 + 20, channels: 4, background: '#eee' } }).composite(composites).png().toFile(path.join(out, `sheet-${String(start / 12 + 1).padStart(2, '0')}.png`));
}
console.log(out);
