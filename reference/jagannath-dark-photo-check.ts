import { writeFileSync, readFileSync } from 'node:fs';
import React, { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ChitraTemplate } from '../src/templates/chitra.tsx';
import { sampleFor } from '../src/templates/sample.ts';

Object.assign(globalThis, { React });

const photoSrc = 'data:image/jpeg;base64,' + readFileSync('reference/photo-test.jpg').toString('base64');
const data = { ...sampleFor('jagannath-dark', 'en'), photo: { src: photoSrc, position: '50% 30%' } };
const html = renderToStaticMarkup(createElement(ChitraTemplate, { data, slug: 'jagannath-dark' }));
writeFileSync('reference/jagannath-dark-photo-en.html', html);
console.log('photo html written', Buffer.byteLength(html));
