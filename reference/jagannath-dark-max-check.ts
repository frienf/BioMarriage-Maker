import { writeFileSync } from 'node:fs';
import React, { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ChitraTemplate } from '../src/templates/chitra.tsx';
import { sampleFor } from '../src/templates/sample.ts';
import type { DocLocale } from '../src/lib/biodata.ts';

// The local tsx runner uses classic JSX; Next normally supplies this transform.
Object.assign(globalThis, { React });

const EXPECTATIONS =
  'A kind, understanding partner who values mutual respect, shared goals and family. Pune or Mumbai preferred, with an interest in balance and values.';
const LONG_NAME = 'Ananya Prakash Kulkarni Deshmukh Ravindra Shridhar Kulkarni-Deshmukh';
console.log('expectations length', EXPECTATIONS.length, 'long name length', LONG_NAME.length);

const localized = (locale: DocLocale) =>
  locale === 'en'
    ? { education: [{ qualification: 'M.Sc. Data Science', institution: 'Pune University', year: '2020' },
                    { qualification: 'B.Sc. Statistics', institution: 'Fergusson College', year: '2018' },
                    { qualification: 'HSC', institution: 'Pune College', year: '2016' }],
        occupation: 'Senior Data Analyst', workLocation: 'Pune', income: '\u20B9 25,00,000 per annum',
        about: 'Calm, curious and close to family. Enjoys music, reading and weekend treks.' }
    : locale === 'hi'
    ? { education: [{ qualification: 'M.Sc. \u0938\u093e\u091f\u0930 \u0938\u093e\u0907\u0928\u094d\u0938, \u092a\u0941\u0923\u0947 \u0935\u094d\u0935\u093f\u0935\u093f\u0915\u094d\u0937\u0923', institution: 'Pune University', year: '2020' },
                    { qualification: 'B.Sc. Statistics', institution: 'Fergusson College', year: '2018' },
                    { qualification: 'HSC', institution: 'Pune College', year: '2016' }],
        occupation: 'Senior Data Analyst', workLocation: 'Pune', income: '\u20B9 25,00,000 per annum',
        about: 'Calm, curious and close to family. Enjoys music, reading and weekend treks.' }
    : { education: [{ qualification: 'M.Sc. \u0921\u093e\u091f\u0930 \u0938\u093e\u0907\u0928\u094d\u0938, \u092a\u0941\u0923\u0947 \u0935\u094d\u0935\u093f\u0935\u093f\u0915\u094d\u0937\u0923', institution: 'Pune University', year: '2020' },
                    { qualification: 'B.Sc. Statistics', institution: 'Fergusson College', year: '2018' },
                    { qualification: 'HSC', institution: 'Pune College', year: '2016' }],
        occupation: 'Senior Data Analyst', workLocation: 'Pune', income: '\u20B9 25,00,000 per annum',
        about: 'Calm, curious and close to family. Enjoys music, reading and weekend treks.' };

for (const locale of ['en', 'hi', 'mr'] as DocLocale[]) {
  const loc = localized(locale);
  const max = {
    ...sampleFor('jagannath-dark', locale),
    caste: locale === 'en' ? 'Maratha' : '\u092e\u0930\u093e\u0920\u093e',
    complexion: locale === 'en' ? 'Wheatish' : '\u0917\u094c\u0930\u0940' ,
    ...loc,
    education: loc.education,
    employer: locale === 'en' ? 'Healthcare technology' : 'Healthcare technology',
    siblings: [
      { relation: 'brother' as const, name: 'Rohan', note: 'Engineer' },
      { relation: 'sister' as const, name: 'Isha', note: 'Teacher' },
      { relation: 'brother' as const, name: 'Siddharth', note: 'Doctor' },
      { relation: 'sister' as const, name: 'Meera', note: 'Designer' }
    ],
    familyType: 'nuclear' as const,
    familyNativePlace: locale === 'en' ? 'Satara' : 'Satara',
    rashi: locale === 'en' ? 'Mesh' : '\u092e\u0947\u0937',
    nakshatra: locale === 'en' ? 'Ashwini' : '\u0905\u0936\u094d\u0935\u093f\u0928\u0940',
    gotra: 'Kashyap',
    gan: locale === 'en' ? 'Deva' : '\u0926\u0947\u0935',
    nadi: locale === 'en' ? 'Madhya' : '\u092e\u0927\u094d\u092f',
    charan: locale === 'en' ? '2' : '\u0968',
    expectations: EXPECTATIONS,
    altPhone: '+91 96000 00034',
    email: 'ananya@example.com'
  };
  const maxHtml = renderToStaticMarkup(createElement(ChitraTemplate, { data: max, slug: 'jagannath-dark' }));
  writeFileSync(`reference/jagannath-dark-max-${locale}.html`, maxHtml);

  const longName = { ...max, fullName: LONG_NAME };
  const longHtml = renderToStaticMarkup(createElement(ChitraTemplate, { data: longName, slug: 'jagannath-dark' }));
  writeFileSync(`reference/jagannath-dark-longname-${locale}.html`, longHtml);
  console.log(locale, 'written', Buffer.byteLength(maxHtml), Buffer.byteLength(longHtml));
}
