import type { DocLocale } from '../biodata.ts';
import type { Graha } from './types.ts';
import type { ChartKind } from './charts/types.ts';

export type KundliLabels = {
  graha: Record<Graha, { name: string; abbr: string }>;
  sign: string[];
  nakshatra: string[];
  ascAbbr: string;
  ui: {
    chartTitles: Record<ChartKind, string>;
    divisionalPill: string;
    person: string;
    birthLine: (date: string, time: string | null, place: string) => string;
    grahaCol: string;
    signCol: string;
    degreeCol: string;
    nakshatraCol: string;
    retroCol: string;
    retroNote: string;
    lagna: string;
    noLagnaNote: string;
    footerComputed: string;
    footerManual: string;
    unknownTime: string;
    dashaTitle: string;
    currentPeriod: string;
    subPeriod: string;
    dashaMethod: string;
    datesCol: string;
    durationCol: string;
    chartUnavailable: string;
    unavailable: string;
    fixture: string;
  };
};

const EN_SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const DEV_SIGNS = ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'];
const NAKSHATRAS_EN = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha',
  'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha',
  'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha',
  'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'
];
const NAKSHATRAS_DEV = [
  'अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशीर्ष', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'आश्लेषा',
  'मघा', 'पूर्वाफाल्गुनी', 'उत्तराफाल्गुनी', 'हस्त', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा',
  'ज्येष्ठा', 'मूळ', 'पूर्वाषाढा', 'उत्तराषाढा', 'श्रवण', 'धनिष्ठा', 'शततारका', 'पूर्वाभाद्रपदा',
  'उत्तराभाद्रपदा', 'रेवती'
];

const GRAHA_NAMES = {
  en: ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'],
  hi: ['सूर्य', 'चंद्र', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि', 'राहु', 'केतु'],
  mr: ['सूर्य', 'चंद्र', 'मंगळ', 'बुध', 'गुरू', 'शुक्र', 'शनी', 'राहू', 'केतू']
} as const;
const GRAHA_ABBR = {
  en: ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'],
  hi: ['सू', 'चं', 'मं', 'बु', 'गु', 'शु', 'श', 'रा', 'के'],
  mr: ['सू', 'चं', 'मं', 'बु', 'गु', 'शु', 'श', 'रा', 'के']
} as const;

export function kundliLabels(locale: DocLocale): KundliLabels {
  const names = GRAHA_NAMES[locale];
  const abbreviations = GRAHA_ABBR[locale];
  const graha = Object.fromEntries(
    names.map((name, index) => [['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu'][index], { name, abbr: abbreviations[index] }])
  ) as KundliLabels['graha'];
  const signs = locale === 'en' ? EN_SIGNS : locale === 'mr' ? [...DEV_SIGNS.slice(0, 6), 'तूळ', ...DEV_SIGNS.slice(7)] : DEV_SIGNS;
  const nakshatra = locale === 'en' ? NAKSHATRAS_EN : NAKSHATRAS_DEV;
  const devanagari = locale !== 'en';
  const chartTitles: Record<ChartKind, string> = locale === 'en'
    ? {
        d1: 'Kundali', chandra: 'Chandra Kundali', surya: 'Surya Kundali',
        d2: 'D2 Hora', d3: 'D3 Drekkana', d4: 'D4 Chaturthamsha',
         d7: 'D7 Saptamsha', d9: 'D9 Navamsha', d10: 'D10 Dashamsha',
         d12: 'D12 Dwadashamsha', d16: 'D16 Shodashamsha', d20: 'D20 Vimshamsha',
         d24: 'D24 Chaturvimshamsha', d27: 'D27 Bhamsha', d30: 'D30 Trimshamsha',
         d40: 'D40 Khavedamsha', d45: 'D45 Akshavedamsha', d60: 'D60 Shashtyamsha',
         dasha: 'Vimshottari Dasha'
      }
    : {
        d1: 'कुंडली', chandra: 'चंद्र कुंडली', surya: 'सूर्य कुंडली',
        d2: 'D2 होरा', d3: 'D3 द्रेष्काण', d4: 'D4 चतुर्थांश',
         d7: 'D7 सप्तमांश', d9: 'D9 नवांश', d10: 'D10 दशांश',
         d12: 'D12 द्वादशांश', d16: 'D16 षोडशांश', d20: 'D20 विंशांश',
         d24: 'D24 चतुर्विंशांश', d27: 'D27 भांश', d30: 'D30 त्रिंशांश',
         d40: 'D40 खवेदांश', d45: 'D45 अक्षवेदांश', d60: 'D60 षष्ट्यंश',
         dasha: 'विंशोत्तरी दशा'
      };

  return {
    graha,
    sign: signs,
    nakshatra,
    ascAbbr: devanagari ? 'ल' : 'L',
    ui: {
      chartTitles,
      divisionalPill: locale === 'en' ? 'Divisional chart' : 'विभाजित कुंडली',
      person: devanagari ? 'व्यक्ति' : 'Person',
      birthLine: (date, time, place) => `${date} · ${time ?? (locale === 'mr' ? 'वेळ अज्ञात' : 'समय अज्ञात')} · ${place}`,
      grahaCol: devanagari ? 'ग्रह' : 'Graha',
      signCol: devanagari ? 'राशी' : 'Sign',
      degreeCol: devanagari ? 'अंश' : 'Degree',
      nakshatraCol: devanagari ? 'नक्षत्र' : 'Nakshatra',
      retroCol: devanagari ? 'वक्री' : 'Retrograde',
      retroNote: devanagari ? '( ) = वक्री' : '( ) = retrograde',
      lagna: devanagari ? 'लग्न' : 'Lagna',
      noLagnaNote: devanagari ? 'जन्म समय के बिना लग्न नहीं दिखाया गया है।' : 'Lagna is not shown without a birth time.',
      footerComputed: devanagari ? 'गणना की गई · लाहिरी अयनांश · पूर्ण-राशि भाव · मध्यम नोड' : 'Calculated · Lahiri ayanamsa · whole-sign houses · mean node',
      footerManual: devanagari ? 'परिवार द्वारा दी गई जानकारी' : 'As supplied by the family',
      unknownTime: devanagari ? 'जन्म समय अज्ञात' : 'Birth time unknown',
      dashaTitle: chartTitles.dasha,
      currentPeriod: locale === 'en' ? 'Current period' : locale === 'hi' ? 'वर्तमान अवधि' : 'सध्याचा कालखंड',
      subPeriod: locale === 'en' ? 'Sub-period' : locale === 'hi' ? 'उप-अवधि' : 'उप-कालखंड',
      dashaMethod: locale === 'en' ? 'Method: Vimshottari Dasha' : locale === 'hi' ? 'विधि: विंशोत्तरी दशा' : 'पद्धत: विंशोत्तरी दशा',
      datesCol: locale === 'en' ? 'Dates' : 'दिनांक',
      durationCol: locale === 'en' ? 'Duration' : 'अवधि',
      chartUnavailable: locale === 'en' ? 'This chart is not calculated yet.' : locale === 'hi' ? 'यह कुंडली अभी गणना नहीं की गई है।' : 'ही कुंडली अजून मोजली गेलेली नाही.',
      unavailable: locale === 'en' ? 'Dasha data is unavailable.' : locale === 'hi' ? 'दशा डेटा उपलब्ध नहीं है।' : 'दशा डेटा उपलब्ध नाही.',
      fixture: locale === 'en' ? 'Development fixture' : locale === 'hi' ? 'विकास फिक्स्चर' : 'विकास फिक्स्चर'
    }
  };
}
