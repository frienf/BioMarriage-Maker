// Draw slot path + text box over the shiva-ghanta print copy, and crop the
// arch for a close check of the polyline against the drawn frame.
// Run from repo root: node --experimental-strip-types reference/shiva-ghanta-overlay.mjs
import sharp from 'sharp';
import { CHITRA_FRAMES } from '../src/templates/chitra-frames.ts';

const f = CHITRA_FRAMES['shiva-ghanta'];
const s = 2; // print px per CSS px
const sx = f.slot.x * s, sy = f.slot.y * s;
const nums = f.slot.path.replace(/M|L|Z/g, ' ').trim().split(/\s+/).map(Number);
let d = `M ${sx + nums[0] * s} ${sy + nums[1] * s}`;
for (let i = 2; i < nums.length; i += 2) d += ` L ${sx + nums[i] * s} ${sy + nums[i + 1] * s}`;
d += ' Z';
const tx = f.text.left * s, ty = f.text.top * s,
      tw = (794 - f.text.left - f.text.right) * s, th = (1123 - f.text.top - f.text.bottom) * s;
const svg = `<svg width="1588" height="2246" xmlns="http://www.w3.org/2000/svg">
<path d="${d}" fill="rgba(255,0,0,0.12)" stroke="#FF0000" stroke-width="3"/>
<rect x="${tx}" y="${ty}" width="${tw}" height="${th}" fill="none" stroke="#00AA00" stroke-width="3"/>
</svg>`;
await sharp('assets/frames/shiva-ghanta.jpg').composite([{ input: Buffer.from(svg) }]).png().toFile('reference/shiva-ghanta-overlay.png');
console.log('overlay done');
await sharp('reference/shiva-ghanta-overlay.png').extract({ left: 460, top: 240, width: 670, height: 680 }).png().toFile('reference/shiva-ghanta-arch-crop.png');
console.log('arch crop done');
// aspect check of the slot bounding box
console.log('slot', f.slot.x, f.slot.y, f.slot.w, f.slot.h, 'text', f.text.top, f.text.right, f.text.bottom, f.text.left, 'moulding', f.moulding);
