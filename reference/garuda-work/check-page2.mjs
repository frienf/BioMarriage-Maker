import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
const url = process.argv[2];
const res = await fetch(url);
const html = await res.text();
const i = html.indexOf('data:image/jpeg;base64,');
if (i < 0) { console.log('no data uri'); process.exit(1); }
const m = html.slice(i + 'data:image/jpeg;base64,'.length).match(/^[A-Za-z0-9+/=]+/);
const buf = Buffer.from(m[0], 'base64');
const file = readFileSync('assets/frames/garuda.jpg');
console.log('embedded bytes', buf.length, 'file bytes', file.length, 'md5 embedded', createHash('md5').update(buf).digest('hex'), 'md5 file', createHash('md5').update(file).digest('hex'), 'identical', buf.equals(file));
