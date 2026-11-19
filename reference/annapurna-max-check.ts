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
        occupation: 'Senior Data Analyst', workLocation: 'Pune', income: '₹25,00,000 per annum',
        about: 'Calm, curious and close to family. Enjoys music, reading and weekend treks.' }
    : locale === 'hi'
    ? { education: [{ qualification: 'एम.एस्सी. (डेटा सायन्स)', institution: 'पुणे विश्वविद्यालय', year: '2020' },
                    { qualification: 'बी.एस्सी. (सांख्यिकी)', institution: 'फर्ग्युसन महाविद्यालय', year: '2018' },
                    { qualification: 'एच.एस.सी.', institution: 'पुणे कॉलेज', year: '2016' }],
        occupation: 'वरिष्ठ डेटा विश्लेषक', workLocation: 'पुणे', income: '₹25,00,000 प्रति वर्ष',
        about: 'शांत, मिलनसार और परिवार से जुड़ी हुई। पढ़ना, भजन गाना और बागवानी पसंद है।' }
    : { education: [{ qualification: 'एम.एस्सी. (डेटा सायन्स)', institution: 'सावित्रीबाई फुले पुणे विद्यापीठ', year: '2020' },
                    { qualification: 'बी.एस्सी. (सांख्यिकी)', institution: 'फर्ग्युसन महाविद्यालय', year: '2018' },
                    { qualification: 'एच.एस.सी.', institution: 'पुणे कॉलेज', year: '२०१६' }],
        occupation: 'वरिष्ठ डेटा विश्लेषक', workLocation: 'पुणे', income: '₹25,00,000 वार्षिक',
        about: 'शांत, संपर्की आणि कुटुंबाशी जोडलेली. वाचन, संगीत आणि भटके फिरणे आवडते.' };

for (const locale of ['en', 'hi', 'mr'] as DocLocale[]) {
  const loc = localized(locale);
  const max = {
    ...sampleFor('annapurna', locale),
    caste: locale === 'en' ? 'Maratha' : 'मराठा',
    complexion: locale === 'en' ? 'Wheatish' : locale === 'hi' ? 'गेहुआँ' : 'गव्हाळी',
    ...loc,
    education: loc.education,
    employer: locale === 'en' ? 'Healthcare technology' : 'स्वास्थ्य-तकनीक',
    siblings: [
      { relation: 'brother' as const, name: locale === 'en' ? 'Rohan' : 'रोहन', note: locale === 'en' ? 'Engineer' : 'अभियंता' },
      { relation: 'sister' as const, name: locale === 'en' ? 'Isha' : 'ईशा', note: locale === 'en' ? 'Teacher' : 'शिक्षिका' },
      { relation: 'brother' as const, name: locale === 'en' ? 'Siddharth' : 'सिद्धार्थ', note: locale === 'en' ? 'Doctor' : 'डॉक्टर' },
      { relation: 'sister' as const, name: locale === 'en' ? 'Meera' : 'मीरा', note: locale === 'en' ? 'Designer' : 'डिझायनर' }
    ],
    familyType: 'nuclear' as const,
    familyNativePlace: locale === 'en' ? 'Satara' : 'सातारा',
    rashi: locale === 'en' ? 'Mesh' : 'मेष',
    nakshatra: locale === 'en' ? 'Ashwini' : 'अश्विनी',
    gotra: 'Kashyap',
    gan: locale === 'en' ? 'Deva' : 'देव',
    nadi: locale === 'en' ? 'Madhya' : 'मध्य',
    charan: locale === 'en' ? '2' : '२',
    expectations: EXPECTATIONS,
    altPhone: '+91 96000 00034',
    email: 'ananya@example.com'
  };
  const maxHtml = renderToStaticMarkup(createElement(ChitraTemplate, { data: max, slug: 'annapurna' }));
  writeFileSync(`reference/annapurna-max-${locale}.html`, maxHtml);

  const longName = { ...max, fullName: LONG_NAME };
  const longHtml = renderToStaticMarkup(createElement(ChitraTemplate, { data: longName, slug: 'annapurna' }));
  writeFileSync(`reference/annapurna-longname-${locale}.html`, longHtml);
  console.log(locale, 'written', Buffer.byteLength(maxHtml), Buffer.byteLength(longHtml));
}
