const t0 = Date.now();
const slugs = process.argv.slice(2);
let ok = 0, fail = 0;
for (const slug of slugs) {
  const t = Date.now();
  try {
    const r = await fetch(`http://localhost:3010/print/sample/${slug}?lang=en`, { signal: AbortSignal.timeout(90000) });
    if (r.ok) { ok++; console.log('ok  ', slug, ((Date.now() - t) / 1000).toFixed(1) + 's'); }
    else { fail++; console.log('FAIL', slug, r.status); }
    await r.text();
  } catch (e) { fail++; console.log('ERR ', slug, String(e).slice(0, 80)); }
}
console.log(`warmed ${ok} ok, ${fail} failed in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
