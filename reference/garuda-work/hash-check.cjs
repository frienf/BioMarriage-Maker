const sharp = require('sharp');
const fs = require('fs');
const crypto = require('crypto');
const jpg = fs.readFileSync('assets/frames/garuda.jpg');
const head = crypto.createHash('md5').update(jpg).digest('hex');
console.log('file md5', head, jpg.length, 'bytes');
// find first 512 bytes of base64 from file
const b64 = jpg.toString('base64');
console.log('b64 head', b64.slice(0, 80));
