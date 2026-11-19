import type { DocLocale } from './biodata.ts';

const WORDS: Record<DocLocale, ReadonlySet<string>> = {
  en: new Set([
    'about', 'address', 'and', 'born', 'brother', 'degree', 'education', 'engineer',
    'family', 'father', 'from', 'good', 'hobbies', 'i', 'is', 'live', 'looking',
    'mother', 'my', 'name', 'person', 'prefer', 'sister', 'the', 'with', 'work'
  ]),
  hi: new Set([
    'अच्छा', 'अच्छी', 'और', 'उम्र', 'जानकारी', 'जन्म', 'तारीख', 'में', 'मेरी', 'मेरा',
    'मेरे', 'रहता', 'रहती', 'लिए', 'वर्ष', 'शहर', 'स्वभाव', 'है', 'हैं', 'हूँ', 'पढ़ाई',
    'पता', 'पिता', 'माता', 'बहन', 'भाई', 'मेरा', 'मेरी', 'परिवार', 'नाम', 'चाहता',
    'चाहती', 'से', 'साथी', 'जीवनसाथी'
  ]),
  mr: new Set([
    'आहे', 'आहेत', 'आई', 'आवड', 'आणि', 'कुटुंब', 'गाव', 'जोडीदार', 'दिनांक', 'नाव',
    'नम्र', 'माझा', 'माझी', 'माझे', 'माहिती', 'मला', 'मध्ये', 'राहतो', 'राहते',
    'राहतात', 'वडील', 'वय', 'व्यक्तिमत्त्व', 'स्वभाव', 'स्वावलंबी', 'साठी', 'शिक्षण',
    'भाऊ', 'बहीण', 'पत्ता', 'मी'
  ])
};

/** Local word matching keeps biodata on-device and avoids guessing from script alone. */
export function detectDocumentLocale(text: string): DocLocale | null {
  const normalized = text.normalize('NFC').toLowerCase();
  const hasLatin = /\p{Script=Latin}/u.test(normalized);
  const hasDevanagari = /\p{Script=Devanagari}/u.test(normalized);
  if (hasLatin && hasDevanagari) return null;

  const words = new Set(normalized.match(/[\p{L}\p{M}]+/gu) ?? []);
  const candidates: DocLocale[] = hasDevanagari ? ['hi', 'mr'] : hasLatin ? ['en'] : [];
  const scores = candidates
    .map((locale) => ({ locale, score: [...words].filter((word) => WORDS[locale].has(word)).length }))
    .sort((a, b) => b.score - a.score);

  return scores[0]?.score >= 2 && scores[0].score > (scores[1]?.score ?? 0)
    ? scores[0].locale
    : null;
}

export function resolveDetectedLocale(
  detected: DocLocale | null,
  supported: readonly DocLocale[],
  current: DocLocale
): { locale: DocLocale; status: 'none' | 'changed' | 'unchanged' | 'unsupported' } {
  if (!detected) return { locale: current, status: 'none' };
  if (!supported.includes(detected)) return { locale: current, status: 'unsupported' };
  return { locale: detected, status: detected === current ? 'unchanged' : 'changed' };
}
