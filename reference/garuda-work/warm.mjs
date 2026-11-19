const u = 'http://localhost:3000/print/sample/garuda?lang=en';
const r = await fetch(u);
console.log('warm', r.status);
