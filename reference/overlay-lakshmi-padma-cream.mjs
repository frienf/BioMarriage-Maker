// Draw slot path + text box over lakshmi-padma-cream print copy.
import sharp from 'sharp';
import { CHITRA_FRAMES } from '../src/templates/chitra-frames.ts';
const f = CHITRA_FRAMES['lakshmi-padma-cream'];
const s = 2; // print px per CSS px
const sx = f.slot.x * s, sy = f.slot.y * s;
const nums = f.slot.path.replace(/M|L|Z/g, ' ').trim().split(/\s+/).map(Number);
let d = `M ${sx + nums[0] * s} ${sy + nums[1] * s}`;
for (let i = 2; i < nums.length; i += 2) d += ` L ${sx + nums[i] * s} ${sy + nums[i + 1] * s}`;
d += ' Z';
const tx = f.text.left * s, ty = f.text.top * s, tw = (794 - f.text.left - f.text.right) * s, th = (1123 - f.text.top - f.text.bottom) * s;
const svg = `<svg width="1588" height="2246" xmlns="http://www.w3.org/2000/svg">
<path d="${d}" fill="rgba(255,0,0,0.12)" stroke="#FF0000" stroke-width="3"/>
<rect x="${tx}" y="${ty}" width="${tw}" height="${th}" fill="none" stroke="#00AA00" stroke-width="3"/>
<rect x="0" y="0" width="80" height="80" fill="none" stroke="#0000FF" stroke-width="2"/>
</svg>`;
await sharp('assets/frames/lakshmi-padma-cream.jpg').composite([{ input: Buffer.from(svg) }]).png().toFile('reference/lakshmi-padma-cream-overlay.png');
console.log('overlay done');
await sharp('assets/frames/lakshmi-padma-cream.jpg').extract({ left: 1000, top: 180, width: 560, height: 600 }).resize(1120, 1200, { kernel: 'lanczos3' }).png().toFile('reference/lakshmi-padma-cream-arch-crop.png');
console.log('crop done');
