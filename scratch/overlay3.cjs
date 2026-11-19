const sharp = require('sharp');
(async () => {
  // Phase 3 overlay: text box, slot path and margin edges on the print copy.
  const W = 1588, H = 2246;
  const text = { top: 384, right: 170, bottom: 142, left: 170 };
  const slot = { x: 530, y: 149, w: 153, h: 211 };
  const tx = text.left * 2, ty = text.top * 2, tw = (794 - text.left - text.right) * 2, th = (1123 - text.top - text.bottom) * 2;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect x="${tx}" y="${ty}" width="${tw}" height="${th}" fill="none" stroke="#ff0000" stroke-width="4" stroke-opacity="0.9"/>
  <text x="${tx + 6}" y="${ty + 22}" fill="#ff0000" font-size="22" font-family="monospace">text box</text>
  <g transform="translate(${slot.x * 2}, ${slot.y * 2}) scale(2,2)" fill="none" stroke="#00c000" stroke-width="1.5" stroke-opacity="0.95">
    <path d="M 20.5 1.5 L 132 1.5 L 151.5 19 L 151.5 189 L 132 209 L 20.5 209 L 1 189 L 1 19 Z"/>
  </g>
  <rect x="80" y="80" width="${W - 160}" height="${H - 160}" fill="none" stroke="#0066ff" stroke-width="2" stroke-opacity="0.7" stroke-dasharray="10,8"/>
</svg>`;
  const img = await sharp('assets/frames/shri-chakra.jpg').composite([{ input: Buffer.from(svg), left: 0, top: 0 }]).jpeg({ quality: 88 }).toFile('reference/shri-phase3-overlay.jpg');
  console.log('overlay written');
})();
