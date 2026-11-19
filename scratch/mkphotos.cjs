const sharp = require('sharp');
(async () => {
  for (const [w, h, out] of [[400, 533, 'scratch/test-photo-p.jpg'], [380, 380, 'scratch/test-photo-s.jpg'], [460, 310, 'scratch/test-photo-l.jpg']]) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#e8d9c3"/><circle cx="${w / 2}" cy="${h * 0.42}" r="${Math.min(w, h) * 0.24}" fill="#c9a06a"/><ellipse cx="${w / 2}" cy="${h * 0.95}" rx="${w * 0.32}" ry="${h * 0.32}" fill="#a8763f"/></svg>`;
    await sharp(Buffer.from(svg)).jpeg({ quality: 60 }).toFile(out);
    const sz = require('fs').statSync(out).size;
    console.log(out, sz, 'bytes, base64 ~', Math.ceil(sz * 4 / 3));
  }
})();
