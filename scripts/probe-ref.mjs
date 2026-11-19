import sharp from 'sharp';

const { data, info } = await sharp('Design Template/image_d6a38b0.jpg').removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w } = info;
const cls = (x, y) => { const i = (y * w + x) * 3; const r = data[i], g = data[i + 1], b = data[i + 2]; if (r > 240 && g > 230 && b > 200 && (r - b) < 50) return 'C'; if (r > 245 && g > 245 && b > 245) return 'W'; return 'G'; };

console.log('=== reference source: horizontal scan y=300, x 560..900 (5px step) ===');
let last=null, rs=0;
for(let x=560;x<=900;x+=5){const c=cls(x,300); if(last===null){last=c;rs=x;} else if(c!==last){console.log(last,rs,'..',x-5);last=c;rs=x;}}
console.log(last,rs,'..',900);

console.log('\n=== reference source: horizontal scan y=360, x 560..900 ===');
last=null;rs=0;
for(let x=560;x<=900;x+=5){const c=cls(x,360); if(last===null){last=c;rs=x;} else if(c!==last){console.log(last,rs,'..',x-5);last=c;rs=x;}}
console.log(last,rs,'..',900);

console.log('\n=== reference source: vertical scan x=740, y 100..500 (5px step) ===');
last=null;rs=0;
for(let y=100;y<=500;y+=5){const c=cls(740,y); if(last===null){last=c;rs=y;} else if(c!==last){console.log(last,rs,'..',y-5);last=c;rs=y;}}
console.log(last,rs,'..',500);

console.log('\n=== reference source: vertical scan x=800, y 100..500 ===');
last=null;rs=0;
for(let y=100;y<=500;y+=5){const c=cls(800,y); if(last===null){last=c;rs=y;} else if(c!==last){console.log(last,rs,'..',y-5);last=c;rs=y;}}
console.log(last,rs,'..',500);
