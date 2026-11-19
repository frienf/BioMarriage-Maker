const fs = require('fs');
const maxcheck = fs.readFileSync('scratch/maxcheck.cjs', 'utf8');
// build the exact hi max payload the same way maxcheck does by evaluating its constants
const src = fs.readFileSync('scratch/maxcheck.cjs', 'utf8');
const m = src.match(/const hi = \{[\s\S]*?\n  \};/);
if (!m) { console.log('not found'); process.exit(0); }
const photo = fs.readFileSync('scratch/test-photo-p.jpg').toString('base64');
const hi = eval('(' + m[0].replace(/^const hi = /, '').replace(/;\s*$/, '') + ')');
hi.photo = { src: 'data:image/jpeg;base64,' + photo, position: '50% 30%' };
const url = 'http://localhost:3000/print/debug-max/shri-chakra?lang=hi&data=' + encodeURIComponent(JSON.stringify(hi));
console.log('hi max photo url len', url.length);
const http = require('http');
http.get(url, (res) => {
  let n = 0;
  res.on('data', (c) => { n += c.length; if (n > 4 * 1024 * 1024) res.destroy(); });
  res.on('end', () => console.log('status', res.statusCode, 'bytes', n));
  res.on('error', (e) => console.log('res err', e.message));
}).on('error', (e) => console.log('req err', e.message));
