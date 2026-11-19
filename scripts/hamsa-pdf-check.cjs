const fs = require('fs');
const s = fs.readFileSync('proofs/saraswati-hamsa.pdf').toString('latin1');
for (const t of ['Ananya', 'Kulkarni', 'Personal details', 'Saraswati']) {
  console.log(`${t}: ${s.includes(t)}`);
}
console.log('raster images:', (s.match(/\/Subtype\s*\/Image/g) || []).length);
console.log('text ops:', (s.match(/\/Tx\b/g) || []).length, 'fonts:', (s.match(/\/Type\s*\/Font/g) || []).length);
