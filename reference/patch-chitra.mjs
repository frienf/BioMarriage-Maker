import { readFileSync, writeFileSync } from 'node:fs';
const p = 'src/templates/chitra.tsx';
let s = readFileSync(p, 'utf8');
const before = s;
const pair = (a, b) => {
  if (!s.includes(a)) throw new Error('not found: ' + a);
  s = s.split(a).join(b);
};
// lineHeight for the body (1.1 dense)
pair("slug === 'saraswati-quill' || slug === 'saraswati-pustak' || slug === 'saraswati-hamsa') ? 1.1",
     "slug === 'saraswati-quill' || slug === 'saraswati-pustak' || slug === 'saraswati-hamsa' || slug === 'durga-simha') ? 1.1");
// header marginBottom 4
pair("slug === 'garuda' || slug === 'saraswati-hamsa' ? 4 : slug === 'saraswati-quill' || slug === 'saraswati-pustak' ? 4 : 10",
     "slug === 'garuda' || slug === 'saraswati-hamsa' || slug === 'durga-simha' ? 4 : slug === 'saraswati-quill' || slug === 'saraswati-pustak' ? 4 : 10");
// name size: 24 and lineHeight 1.1 group
pair("'saraswati-pustak' || slug === 'saraswati-hamsa') ? (slug === 'garuda' || slug === 'saraswati-hamsa' ? 24 : 26)",
     "'saraswati-pustak' || slug === 'saraswati-hamsa' || slug === 'durga-simha') ? (slug === 'garuda' || slug === 'saraswati-hamsa' || slug === 'durga-simha' ? 24 : 26)");
pair("'saraswati-pustak' || slug === 'saraswati-hamsa') ? (slug === 'garuda' ? 1.0 : 1.1)",
     "'saraswati-pustak' || slug === 'saraswati-hamsa' || slug === 'durga-simha') ? (slug === 'garuda' ? 1.0 : 1.1)");
// kicker marginTop 0
pair("marginTop: slug === 'garuda' || slug === 'saraswati-hamsa' ? 0",
     "marginTop: slug === 'garuda' || slug === 'saraswati-hamsa' || slug === 'durga-simha' ? 0");
// subtitle size 13
pair("fontSize: slug === 'shankha-mandala' ? 13 : slug === 'garuda' || slug === 'saraswati-hamsa' ? 13",
     "fontSize: slug === 'shankha-mandala' ? 13 : slug === 'garuda' || slug === 'saraswati-hamsa' || slug === 'durga-simha' ? 13");
pair("marginTop: slug === 'garuda' || slug === 'saraswati-hamsa' ? 0 : slug === 'saraswati-quill' ? 0 : undefined }}>{built.subtitle}</p>",
     "marginTop: slug === 'garuda' || slug === 'saraswati-hamsa' || slug === 'durga-simha' ? 0 : slug === 'saraswati-quill' ? 0 : undefined }}>{built.subtitle}</p>");
// columnGap 16
pair("slug === 'garuda' || slug === 'saraswati-hamsa' ? 16 : slug === 'saraswati-quill' || slug === 'saraswati-pustak' ? 16 : 24 }}>",
     "slug === 'garuda' || slug === 'saraswati-hamsa' || slug === 'durga-simha' ? 16 : slug === 'saraswati-quill' || slug === 'saraswati-pustak' ? 16 : 24 }}>");
// section margin 2
pair("slug === 'garuda' || slug === 'saraswati-hamsa' ? 2 : slug === 'saraswati-quill' || slug === 'saraswati-pustak' ? 2 : 7 }}>",
     "slug === 'garuda' || slug === 'saraswati-hamsa' || slug === 'durga-simha' ? 2 : slug === 'saraswati-quill' || slug === 'saraswati-pustak' ? 2 : 7 }}>");
// h2 margin / paddingBottom / fontSize / lineHeight
pair("slug === 'saraswati-pustak' || slug === 'saraswati-hamsa' ? '0 0 2px' : '0 0 3px',",
     "slug === 'saraswati-pustak' || slug === 'saraswati-hamsa' || slug === 'durga-simha' ? '0 0 2px' : '0 0 3px',");
pair("slug === 'saraswati-pustak' || slug === 'saraswati-hamsa' ? 1 : 2,",
     "slug === 'saraswati-pustak' || slug === 'saraswati-hamsa' || slug === 'durga-simha' ? 1 : 2,");
pair("slug === 'saraswati-hamsa' ? 14 : 16,",
     "slug === 'saraswati-hamsa' || slug === 'durga-simha' ? 14 : 16,");
pair("slug === 'saraswati-quill' || slug === 'saraswati-pustak' || slug === 'saraswati-hamsa' ? 1.15 : 1.25,",
     "slug === 'saraswati-quill' || slug === 'saraswati-pustak' || slug === 'saraswati-hamsa' || slug === 'durga-simha' ? 1.15 : 1.25,");
if (s === before) throw new Error('no change made');
writeFileSync(p, s);
console.log('done');
