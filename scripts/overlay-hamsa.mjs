import sharp from 'sharp';

// CSS-px boxes mapped to print px (x*2). Text box: left/right 98, top 364, bottom 104 (box y 364..1019).
const svg = [
  '<svg xmlns="http://www.w3.org/2000/svg" width="1588" height="2246">',
  '<rect x="196" y="728" width="1196" height="1310" stroke="#FF0000" stroke-width="4" fill="none" stroke-dasharray="18 12"/>',
  '<circle cx="793" cy="480" r="144" stroke="#00C0FF" stroke-width="5" fill="none"/>',
  '<line x1="500" y1="684" x2="1090" y2="684" stroke="#FF8800" stroke-width="3"/>',
  '<line x1="500" y1="728" x2="1090" y2="728" stroke="#00FF00" stroke-width="3" stroke-dasharray="10 8"/>',
  '</svg>'
].join('\n');

// circle in svg needs diameter 288 print px (CSS 144)
await sharp('assets/frames/saraswati-hamsa.jpg')
  .composite([{ input: Buffer.from(svg), left: 0, top: 0 }])
  .jpeg({ quality: 80 })
  .toFile('reference/saraswati-hamsa-overlay.jpg');
console.log('overlay written');
