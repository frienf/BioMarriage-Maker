import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detectDocumentLocale, resolveDetectedLocale } from '../src/lib/language-detection.ts';

test('detects English from multiple English-specific words', () => {
  assert.equal(detectDocumentLocale('My name is Rohan. I work as an engineer and live with my family.'), 'en');
});

test('detects Hindi from multiple Hindi words in Devanagari', () => {
  assert.equal(detectDocumentLocale('मेरा नाम राहुल है। मेरा परिवार पुणे में रहता है।'), 'hi');
});

test('detects Marathi from multiple Marathi words in Devanagari', () => {
  assert.equal(detectDocumentLocale('माझे नाव राहुल आहे। माझे कुटुंब पुण्यात राहते।'), 'mr');
});

test('keeps the current language for empty, short, or one-word input', () => {
  for (const text of ['', 'Rohan Pune 1997', 'family family family']) {
    assert.equal(detectDocumentLocale(text), null, JSON.stringify(text));
  }
});

test('does not infer a language from script alone or Latin transliteration', () => {
  assert.equal(detectDocumentLocale('राहुल पुणे १९९७'), null);
  assert.equal(detectDocumentLocale('mera naam hai mera parivar'), null);
  assert.equal(detectDocumentLocale('majhe naav aahe majhe kutumb'), null);
});

test('keeps the current language for mixed-script text', () => {
  assert.equal(detectDocumentLocale('मेरा नाम Rahul is in Pune'), null);
});

test('keeps the current language when Hindi and Marathi scores tie', () => {
  assert.equal(detectDocumentLocale('मेरा नाम माझे नाव'), null);
});

test('chooses a unique Hindi leader when Hindi and Marathi both match', () => {
  assert.equal(detectDocumentLocale('मेरा नाम माझे नाव है'), 'hi');
});

test('chooses a unique Marathi leader when Hindi and Marathi both match', () => {
  assert.equal(detectDocumentLocale('मेरा नाम माझे नाव आहे'), 'mr');
});

test('normalizes capitalization and punctuation for English matching', () => {
  assert.equal(detectDocumentLocale('MY NAME, I WORK AS AN ENGINEER!'), 'en');
});

test('changes only the document language when the selected template supports detection', () => {
  assert.deepEqual(resolveDetectedLocale('hi', ['en', 'hi', 'mr'], 'en'), {
    locale: 'hi',
    status: 'changed'
  });
});

test('preserves the current language when the selected template does not support detection', () => {
  assert.deepEqual(resolveDetectedLocale('en', ['hi'], 'hi'), {
    locale: 'hi',
    status: 'unsupported'
  });
});

test('does not change locale for no detection or when it already matches', () => {
  assert.deepEqual(resolveDetectedLocale(null, ['en', 'hi', 'mr'], 'mr'), {
    locale: 'mr',
    status: 'none'
  });
  assert.deepEqual(resolveDetectedLocale('mr', ['en', 'hi', 'mr'], 'mr'), {
    locale: 'mr',
    status: 'unchanged'
  });
});
