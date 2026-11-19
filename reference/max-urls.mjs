import { maxData } from './max-data.ts';

// Long-name variant: a 62+ character name, on top of the maximum load.
const longName = {
  en: 'Ananya Prakash Kulkarni-Agarwal-Singhania Deshmukh-Patil-Rao-Kulkarni',
  hi: 'अनन्या प्रकाश कुलकर्णी-अग्रवाल-सिंघानिया देशमुख-पाटील-राव-कुलकर्णी',
  mr: 'अनन्या प्रकाश कुलकर्णी-अग्रवाल-सिंघानिया देशमुख-पाटील-राव-कुलकर्णी'
};

const arg = process.argv[2] ?? 'max';
for (const loc of ['en', 'hi', 'mr']) {
  const data = maxData(loc);
  data.templateSlug = 'durga-simha';
  if (arg === 'long') data.fullName = longName[loc];
  const json = JSON.stringify(data);
  const url = `http://localhost:3000/print/debug-max/durga-simha?lang=${loc}&data=${encodeURIComponent(json)}`;
  console.log(url.length, loc);
  console.log(url.slice(0, 120));
  process.stdout.write(url);
  console.log();
}
