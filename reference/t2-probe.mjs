const r = await fetch('http://localhost:3000/print/sample/t2-green-lotus');
const t = await r.text();
console.log('status', r.status);
console.log('ready attr in html:', t.includes('data-print-ready="true"'));
const i = t.indexOf('data-print-ready');
console.log('context:', JSON.stringify(t.slice(i - 80, i + 40)));
const imgs = [...t.matchAll(/<img[^>]+src="([^"]+)"/g)].map((m) => m[1]);
console.log('imgs', imgs.length);
for (const s of imgs) console.log(' -', s.slice(0, 160));
