import sharp from 'sharp';

const { data, info } = await sharp('Design Template/image_d6a38b0.jpg').removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w } = info;
const cls = (x, y) => { const i = (y * w + x) * 3; const r = data[i], g = data[i + 1], b = data[i + 2]; if (r > 240 && g > 230 && b > 200 && (r - b) < 50) return 'C'; if (r > 245 && g > 245 && b > 245) return 'W'; return 'G'; };

function scanY(y, x0, x1, step = 3) {
  const runs = []; let last = null, rs = x0;
  for (let x = x0; x <= x1; x += step) {
    const c = cls(x, y);
    if (last === null) { last = c; rs = x; }
    else if (c !== last) { runs.push([last, rs, x - step]); last = c; rs = x; }
  }
  runs.push([last, rs, x1]);
  return runs;
}

console.log('REF source y=300 (horizontal), x 620..880:');
console.log(scanY(300, 620, 880, 3).map(r => r[0] + ' ' + r[1] + '..' + r[2]).join(' | '));
console.log('\nREF source y=360 (horizontal), x 620..880:');
console.log(scanY(360, 620, 880, 3).map(r => r[0] + ' ' + r[1] + '..' + r[2]).join(' | '));
console.log('\nREF source x=740 (vertical), y 240..400:');
let last=null,rs=240;
for(let y=240;y<=400;y+=3){const c=cls(740,y); if(last===null){last=c;rs=y;} else if(c!==last){console.log(last,rs,'..',y-3);last=c;rs=y;}}
console.log(last,rs,'..',400);
console.log('\nREF source x=800 (vertical), y 240..400:');
last=null;rs=240;
for(let y=240;y<=400;y+=3){const c=cls(800,y); if(last===null){last=c;rs=y;} else if(c!==last){console.log(last,rs,'..',y-3);last=c;rs=y;}}
console.log(last,rs,'..',400);
