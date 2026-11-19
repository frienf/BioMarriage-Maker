import type { DocLocale } from '@/lib/biodata';
import type { Motif } from './motifs.ts';
import type { DeityId } from './deities.ts';

/**
 * The template catalogue: 26 designs over 6 layouts.
 *
 * A layout is code; a template is a row in here. Adding "another traditional
 * design in green" is a row, not a component — which is why there are 26
 * templates and 6 files.
 */

export type LayoutKind = 'kumkum' | 'akash' | 'saral' | 'mayur' | 'paramparik' | 'devotional' | 'chitra' | 't2' | 't3' | 't4';

export type Collection = 'traditional' | 'devotional' | 'modern' | 'minimal' | 'premium' | 'hindi' | 'marathi';

export type Swatch = { hex: string; label: string };

export type TemplateDef = {
  slug: string;
  title: string;
  collection: Collection;
  layout: LayoutKind;
  /** Devotional templates take their colours from the deity theme instead. */
  accent?: string;
  motif?: Motif;
  /** Deities this template is associated with. Primary first. Empty for neutral designs. */
  deities: DeityId[];
  pricePaise: number;
  docLocales: DocLocale[];
  blurb: string;
  pages: 1 | 2;
};

const PRICE = { minimal: 2900, standard: 4900, premium: 9900 } as const;

export const SWATCHES: Record<LayoutKind, Swatch[]> = {
  kumkum: [
    { hex: '#7B1E2B', label: 'Kumkum maroon' },
    { hex: '#1F4D3A', label: 'Banana-leaf green' },
    { hex: '#3B2A6B', label: 'Jamun purple' },
    { hex: '#8A4B12', label: 'Turmeric brown' },
    { hex: '#234E52', label: 'Deep teal' }
  ],
  akash: [
    { hex: '#1F3A68', label: 'Indigo navy' },
    { hex: '#234E52', label: 'Deep teal' },
    { hex: '#3D2F5B', label: 'Aubergine' },
    { hex: '#2B2B2B', label: 'Graphite' }
  ],
  saral: [
    { hex: '#4E6853', label: 'Sage' },
    { hex: '#3F5A6B', label: 'Slate blue' },
    { hex: '#6B5440', label: 'Clay' },
    { hex: '#3E3E3E', label: 'Charcoal' }
  ],
  mayur: [
    { hex: '#0E4F57', label: 'Peacock' },
    { hex: '#5A1E3A', label: 'Plum' },
    { hex: '#1F3A5F', label: 'Royal blue' },
    { hex: '#2F3A2A', label: 'Olive' },
    { hex: '#5A3E2B', label: 'Cocoa brown' }
  ],
  paramparik: [
    { hex: '#8A2A1C', label: 'Sindoor red' },
    { hex: '#5B2A6E', label: 'Violet' },
    { hex: '#1F5A4A', label: 'Emerald' },
    { hex: '#7A4A10', label: 'Haldi brown' },
    { hex: '#7A2E12', label: 'Terracotta' }
  ],
  devotional: [],
  chitra: [],
  t2: [{ hex: '#145250', label: 'Teal green (TODO)' }],
  t3: [{ hex: '#6B3A1E', label: 'Golden brown (TODO)' }, { hex: '#8A5A30', label: 'Terracotta (TODO)' }],
  t4: [{ hex: '#5A3A2B', label: 'Stone brown (TODO)' }],
};

const ALL: DocLocale[] = ['en', 'hi', 'mr'];

const ALL_TEMPLATES: TemplateDef[] = [
  // Traditional
  { slug: 'kumkum', title: 'Kumkum', collection: 'traditional', layout: 'kumkum', accent: '#7B1E2B', deities: [], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'A double-ruled frame with gold corner diamonds and centred headings. An optional Ganesha invocation sits above the name.' },
  { slug: 'rangoli', title: 'Rangoli', collection: 'traditional', layout: 'kumkum', accent: '#1F4D3A', deities: [], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'The traditional frame in banana-leaf green, for families who want something other than maroon.' },
  { slug: 'toran', title: 'Toran', collection: 'traditional', layout: 'kumkum', accent: '#234E52', deities: [], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Turmeric brown and gold, warm under a printer that runs cool.' },

  // Devotional, one deity each
  { slug: 'ganesh-mangal', title: 'Ganesh Mangal', collection: 'devotional', layout: 'devotional', motif: 'ganesh', deities: ['ganesha'], pricePaise: PRICE.standard, docLocales: ALL, pages: 2,
    blurb: 'Ganesha in a lotus mandala, with a second page for contact details and two photographs.' },
  { slug: 'om-shanti', title: 'Om Shanti', collection: 'devotional', layout: 'devotional', motif: 'om', deities: ['om'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'A radiating lotus behind the Om, centred, with a round portrait.' },
  { slug: 'murli-manohar', title: 'Murli Manohar', collection: 'devotional', layout: 'devotional', motif: 'krishna', deities: ['krishna'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'A single peacock feather over a bansuri, kadamba blossoms, pitambar yellow on deep blue.' },
  { slug: 'shiv-shakti', title: 'Shiv Shakti', collection: 'devotional', layout: 'devotional', motif: 'shiv', deities: ['shiva'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Trishul and damru with a crescent moon, inside a rudraksha ring.' },
  { slug: 'lakshmi', title: 'Lakshmi', collection: 'devotional', layout: 'devotional', motif: 'lakshmi', deities: ['lakshmi'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Lotus and a single gold coin, with her charan in the watermark.' },
  { slug: 'ram', title: 'Ram', collection: 'devotional', layout: 'devotional', motif: 'ram', deities: ['ram'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Bow and arrow on a sun disc, with a ray burst behind the details.' },
  { slug: 'hanuman', title: 'Hanuman', collection: 'devotional', layout: 'devotional', motif: 'hanuman', deities: ['hanuman'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Gada and flag against a rising sun, centred.' },
  { slug: 'saraswati', title: 'Saraswati', collection: 'devotional', layout: 'chitra', motif: 'saraswati', deities: ['saraswati'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Goddess Saraswati seated on a lotus with veena and swan in golden linework, elegant swan corner ornaments, an octagonal gold portrait frame, and a large faint Saraswati yantra behind the details on clean white.' },
  { slug: 'shiva', title: 'Shiva', collection: 'devotional', layout: 'devotional', motif: 'mahadev', deities: ['shiva'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'A coiled naag and the third eye down both borders, with Nandi faintly behind the details.' },
  { slug: 'durga', title: 'Durga', collection: 'devotional', layout: 'devotional', motif: 'durga', deities: ['durga'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Red hibiscus and the temple bell down both borders, with a Navratri kalash faintly behind the details.' },
  { slug: 'ambabai', title: 'Ambabai', collection: 'devotional', layout: 'devotional', motif: 'ambabai', deities: ['ambabai'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Green bangles and a nath down both borders, with a kumkum karanda faintly behind the details, in Kolhapur green and gold.' },
  { slug: 'vitthal', title: 'Vitthal', collection: 'devotional', layout: 'devotional', motif: 'vitthal', deities: ['vitthal'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Tulsi vrindavan and the Varkari dindi flag down both borders, with taal faintly behind the details.' },
  { slug: 'balaji', title: 'Tirupati Balaji', collection: 'devotional', layout: 'devotional', motif: 'balaji', deities: ['balaji'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Shankh and chakra down both borders, with the namam faintly behind the details.' },
  { slug: 'khandoba', title: 'Khandoba', collection: 'devotional', layout: 'devotional', motif: 'khandoba', deities: ['khandoba'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: "The Jejuri deepmal and Khandoba's shield down both borders, with bhandara faintly behind the details." },

  // Devotional, on the owner's page designs (layout chitra: the image is the page)
  { slug: 'vinayak', title: 'Vinayak', collection: 'devotional', layout: 'chitra', deities: ['ganesha'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Ganesha in a laurel wreath inside an interlaced gold border, with a mandala Ganesha faintly behind the details.' },
  { slug: 'gajanan', title: 'Gajanan', collection: 'devotional', layout: 'chitra', deities: ['ganesha'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'A gold temple arch on handmade beige paper, a small line Ganesha at its peak and an oval portrait.' },
  { slug: 'ekadanta', title: 'Ekadanta', collection: 'devotional', layout: 'chitra', deities: ['ganesha'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'A line Ganesha and an arched portrait window inside a double gold frame with lotus corners.' },
  { slug: 'siddhivinayak', title: 'Siddhivinayak', collection: 'devotional', layout: 'chitra', deities: ['ganesha'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Ganesha in gold line with lotus vines in three corners and a mandala Ganesha behind the details.' },
  { slug: 'gajmukh', title: 'Gajmukh', collection: 'devotional', layout: 'chitra', deities: ['ganesha'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'A gold line Ganesha face, flowering vine corners and a column of small Ganeshas down the right side.' },
  { slug: 'neelkanth', title: 'Neelkanth', collection: 'devotional', layout: 'chitra', deities: ['shiva'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'A watercolour trishul and damru in a ring of flame, a border of naag, damru and bilva, and Shiva in meditation behind the details.' },
  { slug: 'bholenath', title: 'Bholenath', collection: 'devotional', layout: 'chitra', deities: ['shiva'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'A trishul and damru in flame on old parchment, with a border of trishul, damru, bilva and spirals.' },
  { slug: 'vrindavan', title: 'Vrindavan', collection: 'devotional', layout: 'chitra', deities: ['krishna'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: "Peacock feathers, flutes and pink lotus around the page, Krishna's mukut above, and Radha Krishna faintly behind the details." },
  { slug: 'govind', title: 'Govind', collection: 'devotional', layout: 'chitra', deities: ['krishna'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: "Krishna's crown and flute in gold on white, inside a sage border with lotus and feather corners." },
  { slug: 'kodanda', title: 'Kodanda', collection: 'devotional', layout: 'chitra', deities: ['ram'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: "Ram's bow and arrow on an enamel sun, a border of bows, arrows and suns, and his silhouette behind the details." },
  { slug: 'dhanu', title: 'Dhanu', collection: 'devotional', layout: 'chitra', deities: ['ram'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'A terracotta bow and arrow inside a sun, faint sun discs across the page, and a fine double rule.' },
  { slug: 'gajalakshmi', title: 'Gajalakshmi', collection: 'devotional', layout: 'chitra', deities: ['lakshmi'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Lakshmi on her lotus, framed by maroon waves, caparisoned elephants, kalash and gold coins.' },
  { slug: 'vithoba', title: 'Vithoba', collection: 'devotional', layout: 'chitra', deities: ['vitthal'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Vitthal in gold line, a scalloped portrait frame, and a green and gold border with key-pattern corners.' },
  { slug: 'sankat-mochan', title: 'Sankat Mochan', collection: 'devotional', layout: 'chitra', deities: ['hanuman'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Hanuman carrying the mountain against a sunburst, with gada and mountain bands across an aged page.' },
  { slug: 'sheshashayi', title: 'Sheshashayi', collection: 'devotional', layout: 'chitra', motif: 'narayan', deities: ['vishnu'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'A gold naga hood over a lotus at the head of the page, an oval portrait under a jewelled cobra crown, and Vishnu reclining on Shesha faintly behind the details, on burnt-edge parchment with a carved lotus-bud border.' },
  { slug: 'kanha', title: 'Kanha', collection: 'devotional', layout: 'chitra', motif: 'krishna', deities: ['krishna'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Peacocks and white flowering vines surround aged, torn-edge parchment, with a peacock feather over a flute at the head and a carved oval portrait frame crowned by a peacock.' },

  // Modern
  { slug: 'akash', title: 'Akash', collection: 'modern', layout: 'akash', accent: '#1F3A68', deities: [], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Two columns in navy and white, with quick facts down the side. Easy to scan.' },
  { slug: 'setu', title: 'Setu', collection: 'modern', layout: 'akash', accent: '#234E52', deities: [], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'The modern layout in deep teal.' },
  { slug: 'kshitij', title: 'Kshitij', collection: 'modern', layout: 'akash', accent: '#3D2F5B', deities: [], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'The modern layout in aubergine.' },

  // Minimal
  { slug: 'saral', title: 'Saral', collection: 'minimal', layout: 'saral', accent: '#4E6853', deities: [], pricePaise: PRICE.minimal, docLocales: ALL, pages: 1,
    blurb: 'Quiet sage and charcoal, no frame and no photograph. Nothing extra.' },
  { slug: 'shuddh', title: 'Shuddh', collection: 'minimal', layout: 'saral', accent: '#3F5A6B', deities: [], pricePaise: PRICE.minimal, docLocales: ALL, pages: 1,
    blurb: 'The minimal layout in slate blue.' },

  // Premium
  { slug: 'mayur', title: 'Mayur', collection: 'premium', layout: 'mayur', accent: '#0E4F57', deities: [], pricePaise: PRICE.premium, docLocales: ALL, pages: 1,
    blurb: 'Editorial display type, a fine peacock mark and a coloured spine down the left edge.' },
  { slug: 'kamal', title: 'Kamal', collection: 'premium', layout: 'mayur', accent: '#5a3e2b', deities: [], pricePaise: PRICE.premium, docLocales: ALL, pages: 1,
    blurb: 'The premium layout in plum.' },

  // Devanagari first
  { slug: 'hindi-paramparik', title: 'हिंदी पारंपरिक', collection: 'hindi', layout: 'paramparik', accent: '#7A2E12', deities: [], pricePaise: PRICE.standard, docLocales: ['hi'], pages: 1,
    blurb: 'Laid out for Hindi from the start, with a jhalar strip across the head of the page.' },
  { slug: 'marathi-paramparik', title: 'मराठी पारंपरिक', collection: 'marathi', layout: 'paramparik', accent: '#8A2A1C', deities: [], pricePaise: PRICE.standard, docLocales: ['mr'], pages: 1,
    blurb: 'Laid out for Marathi from the start, with Devanagari numerals throughout.' },

  // Rebuilt designs (code-based, full-page decorative art + measured photo/content)
  { slug: 't1-lakshmi-elephants', title: 'Lakshmi Elephants', collection: 'devotional', layout: 'chitra', motif: 'lakshmi', deities: ['lakshmi'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1, blurb: 'Lakshmi seated on a lotus between two elephants, a round portrait in a lotus-petal frame, and a faint Sri Yantra behind the details, inside a terracotta border of gilded lotuses and kalash.' },
  { slug: 't2-green-lotus', title: 'Green Lotus', collection: 'traditional', layout: 't2', accent: '#145250', deities: ['lakshmi'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1, blurb: 'Rebuilt from Design Template image_404a553f (full decorative background + circle photo + left lotus strip).' }, // confirmed Lakshmi by viewing the art (Lakshmi figure at top-center)
  { slug: 't3-murugan-vel', title: 'Murugan Vel', collection: 'devotional', layout: 't3', accent: '#8A5A30', deities: ['murugan'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1, blurb: 'Rebuilt from Design Template image_9372ce8f (full decorative parchment + rect photo + peacock feather border). Art must be regenerated at A4 ratio.' },
  { slug: 't4-stone-arch', title: 'Stone Arch', collection: 'premium', layout: 't4', accent: '#5A3A2B', deities: [], pricePaise: PRICE.premium, docLocales: ALL, pages: 1, blurb: 'Rebuilt from Design Template image_30039c0 (carved stone decorative border + arched photo + deity niche).' }, // exception: no clear deity in the art

  // Shrinathji (Pichwai): cows and pink lotuses in a peacock-teal border, a peacock
  // feather and gold tilak at the head, an arched window for the portrait, and a
  // Pichwai Krishna faintly behind the details. Navy arched window is the empty state.
  { slug: 'shrinathji', title: 'Shrinathji', collection: 'devotional', layout: 'chitra', motif: 'krishna', deities: ['krishna'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Cows and pink lotuses in a Pichwai border of peacock teal, a peacock feather and gold tilak at the head, an arched window for the portrait, and a Pichwai Krishna faintly behind the details.' },
  { slug: 'murugan-vel', title: 'Murugan Vel', collection: 'devotional', layout: 'chitra', motif: 'murugan', deities: ['murugan'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Murugan standing with the Vel under a peacock-feather border, a notched portrait frame, and a faint mountain range with the sacred spear behind the details, on warm parchment.' },
  // Padma Shankha: golden Shankha (conch) in a lotus/sunburst mandala at the
  // head, a continuous soft pink lotus vine down the left edge, a slender vertical
  // rectangle photo frame with thin double rose-gold border and leaf accents at
  // the top right, and a faint full-bloom lotus watermark behind the details.
  { slug: 'padma-shankha', title: 'Padma Shankha', collection: 'devotional', layout: 'chitra', motif: 'shankha', deities: ['vishnu'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'A golden Shankha in a lotus mandala at the head, a soft pink lotus vine running the left edge, a slender rose-gold portrait frame, and a faint full-bloom lotus behind the details on clean white.' },
  // Surya: a golden sun with the all-seeing eye at the head, a circular sunburst
  // portrait frame at the top right, corner sun ornaments, and a large faint solar
  // mandala behind the details on warm cream parchment.
  { slug: 'surya', title: 'Surya', collection: 'devotional', layout: 'chitra', motif: 'surya', deities: [], pricePaise: PRICE.standard, docLocales: ALL, pages: 1, // exception: Surya is not in the deity list; premium/aesthetic sun design
    blurb: 'A golden Surya with the all-seeing eye at the head, a circular sunburst portrait frame, corner sun ornaments, and a large faint solar mandala behind the details on warm cream.' },
  { slug: 'dhanalakshmi', title: 'Dhanalakshmi', collection: 'devotional', layout: 'chitra', motif: 'lakshmi', deities: ['lakshmi'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Lakshmi seated on her lotus between two elephants under a cusped temple arch, an oval portrait framed by a gold lotus crown and leaf ornament, kalash and gold coin garlands on deep maroon, and a faint Sri Yantra behind the details.' },
  { slug: 'bajrangbali', title: 'Bajrangbali', collection: 'devotional', layout: 'chitra', motif: 'hanuman', deities: ['hanuman'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'A seated Hanuman in rust line art beside a framed portrait, a faint gada over the Dronagiri mountain behind the details, and a terracotta border of white chevrons with a clay pot in each corner.' },
  // Lakshmi Padma (new chitra frame): Goddess Lakshmi seated on a lotus in
  // golden line drawing, rich left-side lotus vine in teal and pink, circular
  // lotus-petal portrait frame (oval, equal w/h) at top right, and a faint lotus
  // pond watermark rising from the bottom centre-right on warm cream.
  { slug: 'lakshmi-padma', title: 'Lakshmi Padma', collection: 'devotional', layout: 'chitra', motif: 'lakshmi', deities: ['lakshmi'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Goddess Lakshmi seated on a lotus in golden linework, a rich teal-and-pink lotus vine along the left edge, a circular lotus-petal portrait frame, and a quiet lotus pond faintly behind the details on warm cream.' },
  // Gokul (new chitra frame): Krishna pastoral — a matka overflowing with curd
  // and a horizontal bansuri (flute) with hanging tassel at the head, continuous
  // folk-style lotus vines with white cows (decorative collars/spots) and peacocks
  // along left, right and bottom borders, a perfect circular lotus-petal portrait
  // frame at top-right (equal w/h, oval), and a very large faint multi-layered
  // lotus mandala centred on the page, all in warm terracotta on cream.
  { slug: 'gokul', title: 'Gokul', collection: 'devotional', layout: 'chitra', motif: 'krishna', deities: ['krishna'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'A matka overflowing with curd and a bansuri at the head, cows and peacocks among lotus vines on all sides, a circular lotus-petal portrait frame, and a large faint mandala behind the details in warm terracotta on cream.' },

  // Kartikeya (new chitra frame, R11): Murugan standing with the vel, a
  // peacock beside him, a carved stone portrait window at the top right, a
  // faint Shatkona watermark behind the details, and a dark charcoal bronze
  // border of beaded chain horseshoe arches and vel heads. Sparkle rebuilt
  // by mirror of bottom-left corner; art scaled 1.36; pure white margin.
  { slug: 'kartikeya', title: 'Kartikeya', collection: 'devotional', layout: 'chitra', motif: 'murugan', deities: ['murugan'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'A bronze Murugan with his vel and peacock above a carved stone window for the portrait, a faint Shatkona behind the details, and a charcoal border of bronze chain arches and vel heads.' },
  // Simha: golden pavilion with kalash and swastik, vertical rectangle photo
  // opening upper-centre, large faint walking lion watermark, deep teal
  // border with gold peacock feathers and swords. Sparkle rebuilt; art scaled 1.35.
  { slug: 'simha', title: 'Simha', collection: 'premium', layout: 'chitra', motif: 'simha', deities: [], pricePaise: PRICE.standard, docLocales: ALL, pages: 1, // exception: lion motif, no specific deity in list
    blurb: 'A golden pavilion with kalash and Swastik framing the portrait, a deep teal border of peacock feathers and swords, and a large faint walking lion behind the details on cream.' },
  // Trinetra (new chitra frame): Golden Divine Eye (Trinetra) in a sunburst
  // at the head, geometric Art Deco navy and gold frame, large faint Sri Yantra
  // watermark centred on cream paper, octagonal gold portrait opening top-right.
  { slug: 'trinetra', title: 'Trinetra', collection: 'premium', layout: 'chitra', motif: 'trinetra', deities: ['shiva'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'A golden Divine Eye in a sunburst at the head, an octagonal gold portrait frame, strong Art Deco geometric corners in navy and gold, and a large faint Sri Yantra behind the details on cream.' },
  // Sri Yantra: Golden Vaishnava tilak (Urdhva Pundra) flanked by shankhas at
  // head, geometric Art Deco navy-and-gold frame, large faint Sri Yantra
  // watermark behind details, cream paper, upper-centre gold-bracketed rectangle
  // opening. Sparkle rebuilt from mirror; art scaled 1.30 for 20 CSS px margin.
  { slug: 'sri-yantra', title: 'Sri Yantra', collection: 'premium', layout: 'chitra', motif: 'narayan', deities: ['vishnu'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'A golden Vaishnava tilak flanked by shankhas at the head, an upper-centre gold-bracketed portrait frame, geometric navy-and-gold Art Deco corners, and a large faint Sri Yantra behind the details on cream.' },
  // Sudarshana (new chitra frame): dark charcoal field with gold U-mark/conch/chakra border,
  // Balaji's crowned face on a lotus at the head, an ornate arched temple frame for the
  // portrait, and a large faint Sudarshana Chakra watermark behind the details. Distinct
  // from the light-field 'balaji' devotional template.
  { slug: 'sudarshana', title: 'Sudarshana', collection: 'devotional', layout: 'chitra', motif: 'balaji', deities: ['balaji'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Dark charcoal field bordered by gold U-marks, conches and chakras, Balaji’s crowned face on a lotus at the head, an ornate arched temple frame for the portrait, and a large faint Sudarshana Chakra behind the details.' },
  // Jagannath (new chitra frame, devotional): Lord Jagannath of Puri — iconic
  // black face with large round white eyes, ornate crown with lotuses and peacock
  // feathers, multi-foil cusped arched portrait frame, red-gold floral scroll
  // border, faint chariot wheel with flag behind details.
  { slug: 'jagannath', title: 'Jagannath', collection: 'devotional', layout: 'chitra', motif: 'jagannath', deities: [], pricePaise: PRICE.standard, docLocales: ALL, pages: 1, // exception: new motif, no specific deity entry
    blurb: 'Lord Jagannath of Puri — the iconic round-eyed face crowned with lotuses and peacock feathers, inside a multi-foil cusped gold arched frame, on a rich red-and-gold floral scroll border with a faint chariot wheel and flag behind the details.' },
  // Brahma (new chitra frame): Lord Brahma seated on a lotus with four arms,
  // golden kalash with Swastika flanked by swans at the head, ornate arched
  // swan-crowned gold portrait frame, red lotuses and hanging temple bells,
  // warm parchment field with maroon border, faint four-armed Brahma watermark.
  { slug: 'brahma', title: 'Brahma', collection: 'devotional', layout: 'chitra', motif: 'brahma', deities: ['brahma'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Lord Brahma seated in padmasana on a full lotus, a golden kalash with Swastika flanked by hamsa at the head, an arched swan-crowned gold portrait frame, red lotuses and hanging bells along the borders, and a faint four-armed Brahma watermark on warm parchment.' },
  // Note: manifest-based artwork system retired; designs rebuilt as t1-t4 above.
  // t3-murugan-vel was rebuilt here as murugan-vel (layout chitra) from the same source artwork.
  // Durga Trishul (new chitra frame): Golden Trishul bearing Goddess Durga's
  // face at the head, ornate oval gold portrait frame (filigree scrollwork) at
  // top-right, torn-paper edge separating deep maroon panel from warm cream
  // parchment, faint Sri Yantra watermark, marigold and trishul borders.
  { slug: 'durga-trishul', title: 'Durga Trishul', collection: 'devotional', layout: 'chitra', motif: 'durga', deities: ['durga'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Deep maroon upper panel with a torn-paper edge, a golden Trishul bearing Goddess Durga’s face, an ornate oval frame for the portrait, marigold and trishul borders, and a faint Sri Yantra on the cream field below.' },
  { slug: 'vaibhav-lakshmi', title: 'Vaibhav Lakshmi', collection: 'devotional', layout: 'chitra', motif: 'lakshmi', deities: ['lakshmi'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Gold line-art Lakshmi on her lotus, a chamfered portrait window, and a faint Sri Yantra behind the details, on a charcoal page with a gold Art Deco frame.' },
  // Jagannath Mandir (new chitra frame, devotional): Lord Jagannath of Puri in
  // stone temple architecture — distinct from the red-and-gold floral 'jagannath'
  // template. Carved stone relief face between pillars, elephant frieze at the
  // bottom, cusped stone arch portrait opening top-right, faint chariot wheel
  // watermark centred, warm parchment field in sandstone tones.
  { slug: 'jagannath-mandir', title: 'Jagannath Mandir', collection: 'devotional', layout: 'chitra', motif: 'jagannath', deities: [], pricePaise: PRICE.standard, docLocales: ALL, pages: 1, // exception: new motif, no specific deity entry
    blurb: 'Stone temple architecture in sandstone tones with an elephant frieze, a carved Jagannath face between pillars, a cusped stone arch for the portrait, and a faint ornate chariot wheel behind the details.' },
  // Aditya (new chitra frame): a radiant rising sun over three lotuses at the
  // head, an oval portrait framed by a golden sunburst at the top right, a
  // large faint solar star behind the details, and a thin gold border with
  // corner sunbursts on warm cream.
  { slug: 'aditya', title: 'Aditya', collection: 'devotional', layout: 'chitra', motif: 'aditya', deities: [], pricePaise: PRICE.standard, docLocales: ALL, pages: 1, // exception: Surya/Aditya not in the deity list; sun-design, aesthetic choice
    blurb: 'Soft cream field inside a thin gold double border with corner sunbursts, a radiant rising sun over three lotuses at the head, an oval portrait framed by a golden sunburst, and a large faint solar star behind the details.' },
  // Shankha Mandala (new chitra frame): twin golden conches flank a centred
  // circular lotus-petal portrait frame at the head, a large intricate lotus
  // mandala sits behind the details, and a continuous gold lotus-vine border
  // frames a warm golden-beige field. Distinct from padma-shankha (single
  // conch emblem, rectangle portrait top-right, left lotus vine) and from the
  // top-right circular frames of lakshmi-padma, gokul and t1-lakshmi-elephants.
  { slug: 'shankha-mandala', title: 'Shankha Mandala', collection: 'devotional', layout: 'chitra', motif: 'shankha', deities: ['vishnu'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Warm golden-beige field inside an elegant gold lotus-vine border, a circular lotus-petal frame flanked by twin golden conches, and a large intricate lotus mandala behind the details.' },
  // Annapurna (new chitra frame): Goddess Annapurna holding a ladle of grain
  // and a pot of food, a beveled terracotta rectangle portrait frame, a faint
  // purna-kalasha watermark, a terracotta wooden-style border with rope texture.
  { slug: 'annapurna', title: 'Annapurna', collection: 'devotional', layout: 'chitra', motif: 'annapurna', deities: [], pricePaise: PRICE.standard, docLocales: ALL, pages: 1, // exception: Annapurna (Parvati's grain-giving form) has no deity category in the catalogue yet
    blurb: 'Warm cream field inside a terracotta wooden-style border, Goddess Annapurna holding a ladle of grain and a pot of food, a simple rectangular frame for the portrait, and a faint purna-kalasha behind the details.' },
  // Kamadeva (new chitra frame): cream chamfered card, crossed sugarcane bow
  // and arrows with flower (the classic Kamadeva emblem) at the head, a
  // chamfered rose-gold portrait frame, a faint Sri Yantra behind the
  // details, and a thin double rose-gold border with corner triangles.
  { slug: 'kamadeva', title: 'Kamadeva', collection: 'devotional', layout: 'chitra', motif: 'kamadeva', deities: [], pricePaise: PRICE.standard, docLocales: ALL, pages: 1, // exception: Kamadeva (love god) has no deity category in the catalogue yet
    blurb: 'Soft cream chamfered card with a thin double rose-gold border, the crossed sugarcane bow and arrows of Kamadeva at the head, a chamfered frame for the portrait, and a faint Sri Yantra behind the details.' },
  // Balaji Namam (new chitra frame): cream field framed by tall stone temple
  // pillars, the classic Shankha–Namam–Chakra triad at the head, an ornate
  // gold circular frame on a lotus pedestal for the portrait, and a faint
  // Balaji face with crown behind the details. Distinct from 'balaji'
  // (devotional layout, light field, simple shankh/chakra border, no photo
  // frame) and 'sudarshana' (dark charcoal field, gold U-mark border, arched
  // temple frame, Sudarshana Chakra watermark).
  { slug: 'balaji-namam', title: 'Balaji Namam', collection: 'devotional', layout: 'chitra', motif: 'balaji', deities: ['balaji'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Cream field framed by stone temple pillars, the classic Shankha–Namam–Chakra triad at the head, an ornate gold circular frame on a lotus pedestal for the portrait, and a faint Balaji face with crown behind the details.' },
  // Jagannath Dark (new chitra frame, devotional): Lord Jagannath of Puri in
  // gold line art on a deep charcoal field — distinct from the red-and-gold
  // floral 'jagannath' and the sandstone 'jagannath-mandir'. Geometric gold
  // Art-Deco border with corner and mid-side stars, lotus medallion, a
  // chamfered gold portrait frame with a dotted bead border, and a large
  // faint chariot wheel behind the details. Sparkle removed; art scaled 1.7454.
  { slug: 'jagannath-dark', title: 'Jagannath Dark', collection: 'devotional', layout: 'chitra', motif: 'jagannath', deities: [], pricePaise: PRICE.standard, docLocales: ALL, pages: 1, // exception: new motif, no specific deity entry
    blurb: 'A deep charcoal page inside a geometric gold Art-Deco border with corner stars, Lord Jagannath’s gold line-art face in a lotus medallion at the head, a chamfered gold portrait frame with a dotted bead border, and a large faint chariot wheel behind the details.' },
  // Durga Yantra (new chitra frame, R11): soft cream field inside a thin gold double border with
  // stepped Art-Deco corners, dark charcoal geometric side and corner panels with gold lotus
  // motifs, Goddess Durga’s face (third eye, crown, tilak) at the head, a chamfered gold
  // portrait frame at the top right, and a large faint lotus-yantra with central hexagram
  // behind the details. Distinct from 'durga-trishul' (torn maroon panel, golden Trishul,
  // ornate oval frame) and 'durga' (red hibiscus borders, Navratri kalash watermark).
  { slug: 'durga-yantra', title: 'Durga Yantra', collection: 'devotional', layout: 'chitra', motif: 'durga', deities: ['durga'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Cream field framed by dark geometric panels and gold lotus motifs, Goddess Durga’s face at the head, a chamfered gold frame for the portrait, and a faint lotus-yantra with central hexagram behind the details.' },
  // Parvati (new chitra frame): cream field inside a rich gold lotus-vine border with a thin
  // maroon inner rule, Goddess Parvati with crescent moon and lotus at the head, an oval
  // gold frame topped with lotus and crescent for the portrait top-right, and a faint Sri
  // Yantra inside a multi-layered lotus behind the details. Distinct from durga-yantra
  // (dark geometric panels, Durga's face, chamfered frame) and from saraswati (seated
  // figure with veena, swan corners, octagonal frame).
  { slug: 'parvati', title: 'Parvati', collection: 'devotional', layout: 'chitra', motif: 'parvati', deities: ['parvati'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Cream field inside a rich gold lotus-vine border with maroon inner rule, Goddess Parvati with crescent moon and lotus at the head, an oval frame topped with lotus and crescent for the portrait, and a faint Sri Yantra in a lotus behind the details.' },
  // Lakshmi Padma Cream (new chitra frame, new slug for the cream/sage arch
  // design): resolved from the brief's colliding 'lakshmi-padma' — that slug
  // already belongs to the teal-and-pink lotus-vine design (image_404a553f),
  // which stays untouched. Soft minimal padma style: cream field, sage-and-
  // gold border, seated Lakshmi on lotus, cusped arch, geometric lotus.
  { slug: 'lakshmi-padma-cream', title: 'Lakshmi Padma', collection: 'devotional', layout: 'chitra', motif: 'lakshmi', deities: ['lakshmi'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Soft cream field with a sage-and-gold lotus-corner border, Goddess Lakshmi seated on a lotus at the head, a cusped gold arch for the portrait, and a large faint geometric lotus behind the details.' },
  // Jagannath Soft (new chitra frame, devotional): Lord Jagannath of Puri in
  // fine gold line art on a soft cream field — distinct from the red-and-gold
  // floral 'jagannath' (filled face), the sandstone 'jagannath-mandir'
  // (carved stone, elephant frieze) and the charcoal 'jagannath-dark'
  // (dark field, chariot wheel). Thin gold + navy chamfered border with
  // medallion stars in the corners, chamfered gold portrait frame, and a
  // large faint classic Jagannath face watermark. Sparkle removed; art
  // scaled 1506/864.
  { slug: 'jagannath-soft', title: 'Jagannath Soft', collection: 'devotional', layout: 'chitra', motif: 'jagannath', deities: [], pricePaise: PRICE.standard, docLocales: ALL, pages: 1, // exception: new motif, no specific deity entry
    blurb: 'Soft cream field inside a thin gold and navy chamfered border with corner stars, Lord Jagannath’s fine gold line-art face at the head, a chamfered gold frame for the portrait, and a large faint classic Jagannath face behind the details.' },
  // Saraswati Vidya (new chitra frame, devotional): soft cream field framed by
  // gold veena-instrument borders down both sides with scroll flourishes top
  // and bottom, a veena resting on books with a lotus and a small kalash at the
  // head, an ornate oval portrait frame topped with a swan (hamsa) top-right,
  // and a large faint seated Saraswati playing the veena behind the details.
  // Distinct from the existing 'saraswati' chitra frame (swan corner
  // ornaments, octagonal frame, yantra watermark on white) — this design uses
  // the full veena instrument border, a swan-crowned oval opening and a seated
  // figure watermark on cream. Generator sparkle removed; art scaled 1506/896
  // on pure white so the outermost drawn pixel clears 20 CSS px on every side.
  { slug: 'saraswati-vidya', title: 'Saraswati Vidya', collection: 'devotional', layout: 'chitra', motif: 'saraswati', deities: ['saraswati'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Soft cream field framed by gold veena-instrument borders, a veena with books and lotus at the head, an ornate oval frame topped with a swan for the portrait, and a faint seated Saraswati playing the veena behind the details.' },
  // Shiva Ghanta (new chitra frame, devotional): soft parchment field framed
  // by a gold bells-and-crescents border on all four sides, an arched gold
  // frame crowned with the crescent moon and Shiva's third eye for the
  // portrait top-centre, two bell chains at its flanks, and a large faint
  // sunburst behind the details. Distinct from 'shiva' (classic devotional
  // layout) and 'neelkanth' (seated Shiva watermark, icon border). Generator
  // sparkle removed; art scaled 1506/896 on pure white so the outermost drawn
  // pixel clears 20 CSS px on every side.
  { slug: 'shiva-ghanta', title: 'Shiva Ghanta', collection: 'devotional', layout: 'chitra', motif: 'mahadev', deities: ['shiva'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Soft parchment field framed by golden bells and crescents, an arched frame crowned with the crescent and third eye of Shiva, hanging temple bells on either side, and a radiant sunburst behind the details.' },
  // Garuda (new chitra frame, devotional): soft warm cream field inside an
  // elegant gold floral vine-and-lotus border, a near-perfect circular gold
  // frame with a beaded/petal rim centred near the top, crowned by a small
  // seated goddess (Lakshmi) on a lotus with hanging temple bells, and a
  // large faint Garuda (Vishnu's vahana) inside a lotus mandala behind the
  // details. Distinct from shankha-mandala (twin conches flank the circle,
  // golden-beige field, petal rim, lotus-only watermark), from shiva-ghanta
  // (bells-and-crescents border, arch frame, sunburst) and from parvati
  // (oval top-right, crescent finial). Generator sparkle removed; art
  // scaled 1504/896 on pure white; ~20.5 CSS px sides, ~57 top/bottom.
  { slug: 'garuda', title: 'Garuda', collection: 'devotional', layout: 'chitra', motif: 'narayan', deities: ['vishnu'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Soft cream field inside an elegant gold floral border, a circular frame topped with a seated goddess and hanging bells, and a large faint Garuda inside a lotus mandala behind the details.' },
  // Saraswati Quill (new chitra frame, devotional): soft warm cream field with scalloped
  // edges and a teal peacock-feather corner border, an ink pot (kalamdan) with quill and
  // lotus at the head, a multi-foil cusped gold arched portrait frame top-right over a
  // cream opening, and a large faint geometric lotus watermark behind the details. The
  // text box starts below the arched frame so the header centres under the ink-pot emblem.
  // Distinct from 'saraswati' (seated figure, veena, swan, octagonal frame) and
  // 'saraswati-vidya' (veena-instrument borders, swan-crowned oval) — this design's theme
  // is the quill/kalam (writing) rather than the veena. Generator sparkle removed; art
  // scaled 1506/896 on pure white so the outermost drawn pixel clears 20 CSS px on every
  // side.
  { slug: 'saraswati-quill', title: 'Saraswati Quill', collection: 'devotional', layout: 'chitra', motif: 'saraswati', deities: ['saraswati'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Soft cream field with scalloped edges and teal peacock-feather corners, an ink pot with quill and lotus at the head, a multi-foil gold arch for the portrait, and a large faint geometric lotus behind the details.' },
  { slug: 'diya-circular', title: 'Diya Circular', collection: 'devotional', layout: 'chitra', motif: 'om', deities: ['om'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'A diya above a circular lotus portrait frame, a floral border with instrument motifs, and a faint lotus watermark on warm parchment.' },
  { slug: 'saraswati-pustak', title: 'Saraswati Pustak', collection: 'devotional', layout: 'chitra', motif: 'saraswati', deities: ['saraswati'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'An open book and lotuses above a rose-gold rectangular portrait frame, with a single sage lotus vine along the left edge of textured ivory paper.' },
  // Saraswati Hamsa (new chitra frame, R11): Goddess Saraswati theme with the
  // swan (hamsa) foremost — a circular gold lotus-petal portrait frame
  // centred near the top crowned by a small Om symbol and quill, an elegant
  // continuous gold floral scroll border on all four sides, and a large
  // faint swan inside a lotus mandala behind the details on warm cream.
  // Distinct from 'saraswati' (seated figure, veena, octagonal frame, yantra
  // on white), 'saraswati-vidya' (veena-instrument borders, swan-crowned
  // oval), 'saraswati-quill' (ink-pot emblem, scalloped edges, cusped arch)
  // and 'saraswati-pustak' (open book, rectangular frame). Generator sparkle
  // removed (feathered mirror of bottom-left corner); art scaled 1508/864 on
  // pure white so the outermost drawn pixel clears 20 CSS px on every side.
  { slug: 'saraswati-hamsa', title: 'Saraswati Hamsa', collection: 'devotional', layout: 'chitra', motif: 'saraswati', deities: ['saraswati'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Soft cream field inside an elegant gold floral border, a circular frame topped with Om and a quill, and a large faint swan (hamsa) inside a lotus mandala behind the details.' },
  // Durga Simha (new chitra frame, devotional): soft warm cream field inside a
  // rich maroon temple-style border with continuous gold rope/bead bands, a
  // golden Trishul with twin lotuses at the head, an ornate multi-foil cusped
  // arch for the portrait, short temple pillars in the bottom corners, and a
  // faint Goddess Durga seated on her lion behind the details. Distinct from
  // 'durga-trishul' (torn maroon panel, Durga-face Trishul, oval frame),
  // 'durga-yantra' (charcoal Art-Deco panels, chamfered frame) and 'durga'
  // (devotional layout, red hibiscus borders). Sparkle removed; art scaled
  // 1508/864 on pure white so the outermost drawn pixel clears 20 CSS px on
  // every side.
  { slug: 'durga-simha', title: 'Durga Simha', collection: 'devotional', layout: 'chitra', motif: 'durga', deities: ['durga'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Cream field inside a rich maroon temple-style border, a golden Trishul with twin lotuses at the head, an ornate multi-foil arch for the portrait, and a faint Goddess Durga seated on her lion behind the details.' },
  // Raghuveer (new chitra frame, devotional): Ram's jewelled sun-and-bow emblem
  // at the head, an oval jewelled portrait frame top-right, a double crimson
  // border with gold corner sunbursts and side cartouches, and a faint yantra
  // behind the details. Distinct from 'kodanda' (enamel sun, bow-and-arrow
  // border, pale field) and 'dhanu' (terracotta bow inside a sun disc, fine
  // double rule). The title is provisional pending the owner's confirmation.
  { slug: 'raghuveer', title: 'Raghuveer (owner to confirm)', collection: 'devotional', layout: 'chitra', motif: 'ram', deities: ['ram'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Warm cream field inside a double crimson border with gold corner sunbursts, a jewelled sun-and-bow emblem at the head, an oval jewelled frame for the portrait, and a faint yantra behind the details.' },
  // Balaji Murti (new chitra frame, R11): Lord Venkateswara (Tirupati Balaji) as
  // a full standing murti — distinct from 'balaji' (devotional layout, light
  // field, shankh and chakra border, namam watermark), 'balaji-namam' (stone
  // temple pillars, Shankha–Namam–Chakra triad, ornate gold circular portrait
  // frame on a lotus pedestal, faint Balaji face with crown) and 'sudarshana'
  // (dark charcoal field, gold U-mark border, arched temple frame, Sudarshana
  // Chakra watermark). Generator sparkle removed; art scaled 1508/864.
  { slug: 'balaji-murti', title: 'Balaji Murti', collection: 'devotional', layout: 'chitra', motif: 'balaji', deities: ['balaji'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Soft cream field inside a gold leaf border, the sacred shankha, namam disc and chakra at the head, an ornate gold oval frame with a deep red interior for the portrait, and a large faint standing murti of Lord Venkateswara behind the details.' },
  // Shri Chakra (new chitra frame, R1-R13): cream field framed by a dark navy
  // stepped border with gold knotwork and corner lotuses, a golden royal crown
  // with a braided garland at the head, a chamfered (octagonal) double-gold
  // portrait frame top-right, and a large faint Sri Yantra behind the details.
  // Associated with Goddess Lalita Tripura Sundari (Sri Vidya); the catalogue
  // has no lalita category, so the Parvati (Shakti) category carries it. Motif
  // 'sri' (new). The requested slug 'sri-yantra' is taken by the Vaishnava-tilak
  // design, so this one is 'shri-chakra'. Blurb names only what the art shows.
  { slug: 'shri-chakra', title: 'Shri Chakra', collection: 'devotional', layout: 'chitra', motif: 'sri', deities: ['parvati'], pricePaise: PRICE.standard, docLocales: ALL, pages: 1,
    blurb: 'Cream field inside a dark stepped border with gold knotwork and corner lotuses, a golden crown with a braided garland at the head, a chamfered gold frame for the portrait, and a large faint Sri Yantra behind the details.' },
];

// Retain legacy entries for saved drafts and paid orders without listing duplicates.
const LEGACY_DUPLICATES = new Set(['t2-green-lotus', 't3-murugan-vel']);
export const TEMPLATES = ALL_TEMPLATES.filter((t) => !LEGACY_DUPLICATES.has(t.slug));

type LocalizedMetadata = { title: string; blurb: string };
type TranslatedLocale = Exclude<DocLocale, 'en'>;

const TEMPLATE_TRANSLATIONS: Record<TranslatedLocale, Record<string, LocalizedMetadata>> = {
  hi: {
    'kumkum': { title: 'कुमकुम', blurb: 'दोहरी सुनहरी रेखाओं, कोनों में हीरे के आकार और बीच में शीर्षकों वाला पारंपरिक फ्रेम। नाम के ऊपर गणेश वंदना वैकल्पिक है।' },
    'rangoli': { title: 'रंगोली', blurb: 'केले-पत्ते जैसे हरे रंग में पारंपरिक फ्रेम—मरून से अलग रंग चाहने वाले परिवारों के लिए।' },
    'toran': { title: 'तोरण', blurb: 'हल्दी-भूरे और सुनहरे रंगों का गर्मजोशी भरा फ्रेम।' },
    'ganesh-mangal': { title: 'गणेश मंगल', blurb: 'कमल मंडल में गणेश; संपर्क जानकारी और दो तस्वीरों के लिए दूसरा पृष्ठ भी।' },
    'om-shanti': { title: 'ॐ शांति', blurb: 'बीच में ॐ के पीछे फैलता हुआ कमल और साथ में गोल तस्वीर का फ्रेम।' },
    'murli-manohar': { title: 'मुरली मनोहर', blurb: 'गहरी नीली पृष्ठभूमि पर एक मोरपंख, बांसुरी, कदंब के फूल और पीतांबर का पीला रंग।' },
    'shiv-shakti': { title: 'शिव शक्ति', blurb: 'अर्धचंद्र के साथ त्रिशूल और डमरू, रुद्राक्ष की माला के भीतर।' },
    'lakshmi': { title: 'लक्ष्मी', blurb: 'कमल और एक सुनहरा सिक्का; वॉटरमार्क में देवी के चरण।' },
    'ram': { title: 'राम', blurb: 'सूर्य चक्र पर धनुष-बाण और जानकारी के पीछे सूर्य-किरणों का आभामंडल।' },
    'hanuman': { title: 'हनुमान', blurb: 'उगते सूर्य की पृष्ठभूमि में गदा और ध्वज, पृष्ठ के बीच में।' },
    'saraswati': { title: 'सरस्वती', blurb: 'कमल पर विराजमान सरस्वती, वीणा और हंस की सुनहरी रेखाकारी, हंस वाले कोने, अष्टकोणीय फोटो फ्रेम और सफेद पृष्ठ पर हल्का सरस्वती यंत्र।' },
    'shiva': { title: 'शिव', blurb: 'दोनों किनारों पर लिपटा हुआ नाग और तीसरा नेत्र; जानकारी के पीछे हल्के रूप में नंदी।' },
    'durga': { title: 'दुर्गा', blurb: 'दोनों किनारों पर लाल गुड़हल और मंदिर की घंटियां; पीछे हल्का नवरात्रि कलश।' },
    'ambabai': { title: 'अंबाबाई', blurb: 'दोनों किनारों पर हरी चूड़ियां और नथ; कोल्हापुरी हरे-सुनहरे रंग में पीछे हल्का कुंकुम करंडा।' },
    'vitthal': { title: 'विठ्ठल', blurb: 'दोनों किनारों पर तुलसी वृंदावन और वारकरी दिंडी का ध्वज; पीछे हल्के रूप में ताल।' },
    'balaji': { title: 'तिरुपति बालाजी', blurb: 'दोनों किनारों पर शंख और चक्र; जानकारी के पीछे हल्का नामम।' },
    'khandoba': { title: 'खंडोबा', blurb: 'दोनों किनारों पर जेजुरी की दीपमाला और खंडोबा की ढाल; पीछे हल्का भंडारा।' },
    'vinayak': { title: 'विनायक', blurb: 'गुंथी हुई सुनहरी सीमा में लॉरेल माला से घिरे गणेश; पीछे हल्का गणेश मंडल।' },
    'gajanan': { title: 'गजानन', blurb: 'हस्तनिर्मित बेज कागज़ पर सुनहरा मंदिर-तोरण, शिखर पर छोटे रेखाचित्र वाले गणेश और अंडाकार फोटो।' },
    'ekadanta': { title: 'एकदंत', blurb: 'कमल के कोनों वाले दोहरे सुनहरे फ्रेम में रेखाचित्र गणेश और मेहराबदार फोटो खिड़की।' },
    'siddhivinayak': { title: 'सिद्धिविनायक', blurb: 'तीन कोनों में कमल-बेलों वाली सुनहरी गणेश रेखाकारी और जानकारी के पीछे गणेश मंडल।' },
    'gajmukh': { title: 'गजमुख', blurb: 'गणेश के मुख की सुनहरी रेखाकारी, फूलों वाली बेल के कोने और दाईं ओर छोटे गणेशों की कतार।' },
    'neelkanth': { title: 'नीलकंठ', blurb: 'अग्नि-वृत्त में जलरंग का त्रिशूल और डमरू, नाग-डमरू-बिल्व की सीमा और जानकारी के पीछे ध्यानमग्न शिव।' },
    'bholenath': { title: 'भोलेनाथ', blurb: 'पुराने कागज़ पर अग्नि के बीच त्रिशूल और डमरू; सीमा पर त्रिशूल, डमरू, बिल्व और घुमावदार आकृतियां।' },
    'vrindavan': { title: 'वृंदावन', blurb: 'पृष्ठ पर मोरपंख, बांसुरियां और गुलाबी कमल; ऊपर कृष्ण का मुकुट और जानकारी के पीछे हल्के राधा-कृष्ण।' },
    'govind': { title: 'गोविंद', blurb: 'सफेद पृष्ठ पर कृष्ण का सुनहरा मुकुट और बांसुरी, कमल और मोरपंख के कोनों वाली सेज-हरी सीमा में।' },
    'kodanda': { title: 'कोदंड', blurb: 'एनामेल जैसे सूर्य पर राम का धनुष-बाण; सीमा पर धनुष, बाण और सूर्य तथा पीछे उनकी छाया।' },
    'dhanu': { title: 'धनु', blurb: 'सूर्य के भीतर टेराकोटा रंग का धनुष-बाण, पृष्ठ पर हल्के सूर्य-चक्र और बारीक दोहरी रेखा।' },
    'gajalakshmi': { title: 'गजलक्ष्मी', blurb: 'कमल पर लक्ष्मी, मरून लहरों, सजे हुए हाथियों, कलश और सुनहरे सिक्कों से घिरी हुई।' },
    'vithoba': { title: 'विठोबा', blurb: 'सुनहरी रेखाकारी में विठ्ठल, लहरदार फोटो फ्रेम और चाबी-जैसे कोनों वाली हरी-सुनहरी सीमा।' },
    'sankat-mochan': { title: 'संकट मोचन', blurb: 'सूर्य-किरणों की पृष्ठभूमि में पर्वत उठाए हनुमान; पुराने पृष्ठ पर गदा और पर्वत-पट्टियां।' },
    'sheshashayi': { title: 'शेषशायी', blurb: 'पृष्ठ के शीर्ष पर कमल के ऊपर सुनहरा नाग-फन, रत्नजटित नाग-मुकुट के नीचे अंडाकार फोटो और जानकारी के पीछे शेष पर विराजमान विष्णु; जली किनारों वाला कागज़ और नक्काशीदार कमल सीमा।' },
    'kanha': { title: 'कान्हा', blurb: 'पुराने फटे-किनारों वाले कागज़ पर मोर और सफेद फूलों की बेलें; ऊपर बांसुरी पर मोरपंख और मोर-मुकुट वाला नक्काशीदार अंडाकार फोटो फ्रेम।' },
    'akash': { title: 'आकाश', blurb: 'नीले और सफेद रंग में दो कॉलम, बगल में संक्षिप्त जानकारी—आसानी से पढ़ने योग्य।' },
    'setu': { title: 'सेतु', blurb: 'गहरे टील रंग में आधुनिक लेआउट।' },
    'kshitij': { title: 'क्षितिज', blurb: 'बैंगनी रंग में आधुनिक लेआउट।' },
    'saral': { title: 'सरल', blurb: 'शांत सेज और चारकोल रंग; न फ्रेम, न तस्वीर, कुछ भी अतिरिक्त नहीं।' },
    'shuddh': { title: 'शुद्ध', blurb: 'स्लेट-नीले रंग में न्यूनतम लेआउट।' },
    'mayur': { title: 'मयूर', blurb: 'संपादकीय शैली के बड़े अक्षर, मोर का बारीक चिह्न और बाएं किनारे पर रंगीन पट्टी।' },
    'kamal': { title: 'कमल', blurb: 'प्लम रंग में प्रीमियम लेआउट।' },
    'hindi-paramparik': { title: 'हिंदी पारंपरिक', blurb: 'शुरू से हिंदी के लिए बनाया गया लेआउट, पृष्ठ के शीर्ष पर झालर की पट्टी के साथ।' },
    'marathi-paramparik': { title: 'मराठी पारंपरिक', blurb: 'शुरू से मराठी के लिए बनाया गया लेआउट, जिसमें देवनागरी अंक इस्तेमाल किए गए हैं।' },
    't1-lakshmi-elephants': { title: 'लक्ष्मी और हाथी', blurb: 'दो हाथियों के बीच कमल पर विराजमान लक्ष्मी, कमल-पंखुड़ी फ्रेम में गोल फोटो और पीछे हल्का श्री यंत्र; टेराकोटा सीमा पर सुनहरे कमल और कलश।' },
    't4-stone-arch': { title: 'पत्थर का तोरण', blurb: 'नक्काशीदार पत्थर की सजावटी सीमा, मेहराबदार फोटो और देवस्थान वाली पुनर्निर्मित डिज़ाइन।' },
    'shrinathji': { title: 'श्रीनाथजी', blurb: 'मोरपंखी टील रंग की पिचवाई सीमा में गायें और गुलाबी कमल; ऊपर मोरपंख और सुनहरा तिलक, मेहराबदार फोटो और जानकारी के पीछे हल्के कृष्ण।' },
    'murugan-vel': { title: 'मुरुगन वेल', blurb: 'मोरपंख की सीमा के नीचे खड़े मुरुगन और उनका वेल, कटावदार फोटो फ्रेम तथा जानकारी के पीछे हल्की पर्वत-शृंखला और पवित्र भाला; गर्म कागज़ी पृष्ठभूमि।' },
    'padma-shankha': { title: 'पद्म शंख', blurb: 'शीर्ष पर कमल मंडल में सुनहरा शंख, बाएं किनारे पर गुलाबी कमल-बेल, पतला गुलाब-सुनहरा फोटो फ्रेम और सफेद पृष्ठ पर पीछे हल्का खिला कमल।' },
    'surya': { title: 'सूर्य', blurb: 'शीर्ष पर सर्वदर्शी नेत्र सहित सुनहरा सूर्य, गोल सूर्य-किरण फोटो फ्रेम, कोनों में सूर्य-चिह्न और गर्म क्रीम पृष्ठ पर बड़ा हल्का सौर मंडल।' },
    'dhanalakshmi': { title: 'धनलक्ष्मी', blurb: 'मेहराब के नीचे दो हाथियों के बीच कमल पर लक्ष्मी; सुनहरे कमल-मुकुट और पत्ती से घिरा अंडाकार फोटो, गहरे मरून पर कलश और सिक्कों की मालाएं तथा पीछे हल्का श्री यंत्र।' },
    'bajrangbali': { title: 'बजरंगबली', blurb: 'फ्रेम की गई तस्वीर के पास जंग-रंग की रेखाकारी में बैठे हनुमान; पीछे द्रोणगिरि पर हल्की गदा और कोनों में मिट्टी के घड़े वाली टेराकोटा सीमा।' },
    'lakshmi-padma': { title: 'लक्ष्मी पद्म', blurb: 'सुनहरी रेखाकारी में कमल पर विराजमान लक्ष्मी, बाएं किनारे पर टील-गुलाबी कमल-बेल, गोल कमल-पंखुड़ी फोटो फ्रेम और गर्म क्रीम पर पीछे हल्का कमल-सरोवर।' },
    'gokul': { title: 'गोकुल', blurb: 'शीर्ष पर दही से भरी मटकी और बांसुरी; चारों ओर कमल-बेलों में गायें और मोर, गोल कमल-पंखुड़ी फोटो फ्रेम और क्रीम पर गर्म टेराकोटा रंग का हल्का मंडल।' },
    'kartikeya': { title: 'कार्तिकेय', blurb: 'नक्काशीदार पत्थर की फोटो खिड़की के ऊपर कांस्य रंग के मुरुगन, उनका वेल और मोर; पीछे हल्का षट्कोण तथा कांस्य-श्रृंखला की मेहराबों और वेल-मुखों की चारकोल सीमा।' },
    'simha': { title: 'सिंह', blurb: 'कलश और स्वस्तिक वाला सुनहरा मंडप फोटो को घेरे हुए; मोरपंख और तलवारों की गहरी टील सीमा तथा क्रीम पृष्ठ पर पीछे हल्का चलता हुआ सिंह।' },
    'trinetra': { title: 'त्रिनेत्र', blurb: 'शीर्ष पर सूर्य-किरणों में सुनहरा दिव्य नेत्र, अष्टकोणीय फोटो फ्रेम, नेवी-सुनहरे आर्ट डेको कोने और क्रीम पर पीछे बड़ा हल्का श्री यंत्र।' },
    'sri-yantra': { title: 'श्री यंत्र', blurb: 'शीर्ष पर शंखों से घिरा सुनहरा वैष्णव तिलक, ऊपर बीच में सुनहरे ब्रैकेट वाला फोटो फ्रेम, नेवी-सुनहरे ज्यामितीय कोने और क्रीम पर हल्का श्री यंत्र।' },
    'sudarshana': { title: 'सुदर्शन', blurb: 'गहरे चारकोल पृष्ठ पर सुनहरे उ-चिह्न, शंख और चक्र की सीमा; ऊपर कमल पर मुकुटधारी बालाजी, मेहराबदार मंदिर फोटो फ्रेम और पीछे हल्का सुदर्शन चक्र।' },
    'jagannath': { title: 'जगन्नाथ', blurb: 'पुरी के जगन्नाथ का कमल और मोरपंखों से सजा गोल-नेत्र वाला चेहरा, सुनहरी बहुपंखुड़ी मेहराब में; लाल-सुनहरी फूल-बेल सीमा और पीछे हल्का रथ-चक्र व ध्वज।' },
    'brahma': { title: 'ब्रह्मा', blurb: 'पूर्ण कमल पर पद्मासन में विराजमान ब्रह्मा; शीर्ष पर हंसों से घिरा सुनहरा स्वस्तिक-कलश, हंस-मुकुट वाला मेहराबदार फोटो फ्रेम, लाल कमल और गर्म कागज़ पर पीछे हल्के चार-भुजाओं वाले ब्रह्मा।' },
    'durga-trishul': { title: 'दुर्गा त्रिशूल', blurb: 'फटे कागज़ की किनारी वाला गहरा मरून ऊपरी भाग, देवी दुर्गा का मुख लिए सुनहरा त्रिशूल, अंडाकार फोटो फ्रेम, गेंदे और त्रिशूल की सीमा तथा नीचे क्रीम भाग पर हल्का श्री यंत्र।' },
    'vaibhav-lakshmi': { title: 'वैभव लक्ष्मी', blurb: 'कमल पर लक्ष्मी की सुनहरी रेखाकारी, किनारे-कटे फोटो फ्रेम और जानकारी के पीछे हल्का श्री यंत्र; चारकोल पृष्ठ पर सुनहरा आर्ट डेको फ्रेम।' },
    'jagannath-mandir': { title: 'जगन्नाथ मंदिर', blurb: 'रेत-पत्थर के रंगों में मंदिर वास्तुकला और हाथियों की नक्काशीदार पट्टी; स्तंभों के बीच जगन्नाथ का चेहरा, फोटो के लिए मंदिर-मेहराब और पीछे हल्का रथ-चक्र।' },
    'aditya': { title: 'आदित्य', blurb: 'कोनों में सूर्य-किरणों वाली पतली सुनहरी दोहरी सीमा और शीर्ष पर तीन कमलों के ऊपर उगता सूर्य; सुनहरी सूर्य-किरणों में अंडाकार फोटो तथा पीछे हल्का सौर तारा।' },
    'shankha-mandala': { title: 'शंख मंडल', blurb: 'गर्म सुनहरे-बेज पृष्ठ पर कमल-बेल की सुनहरी सीमा; दो सुनहरे शंखों के बीच गोल कमल-पंखुड़ी फोटो फ्रेम और जानकारी के पीछे बारीक कमल मंडल।' },
    'annapurna': { title: 'अन्नपूर्णा', blurb: 'टेराकोटा लकड़ी-जैसी सीमा में गर्म क्रीम पृष्ठ; अनाज की करछी और भोजन-पात्र लिए अन्नपूर्णा, सरल आयताकार फोटो फ्रेम और जानकारी के पीछे हल्का पूर्ण-कलश।' },
    'kamadeva': { title: 'कामदेव', blurb: 'पतली गुलाब-सुनहरी दोहरी सीमा वाला क्रीम कार्ड; शीर्ष पर कामदेव का गन्ने का धनुष और फूल-बाण, किनारे-कटा फोटो फ्रेम और पीछे हल्का श्री यंत्र।' },
    'balaji-namam': { title: 'बालाजी नामम', blurb: 'पत्थर के मंदिर-स्तंभों से घिरा क्रीम पृष्ठ; शीर्ष पर शंख-नामम-चक्र, कमल-आसन पर गोल सुनहरा फोटो फ्रेम और पीछे मुकुटधारी बालाजी का हल्का चेहरा।' },
    'jagannath-dark': { title: 'जगन्नाथ डार्क', blurb: 'कोनों के तारों वाली सुनहरी आर्ट डेको सीमा में गहरा चारकोल पृष्ठ; शीर्ष पर कमल-मेडलियन में जगन्नाथ का सुनहरा रेखाचित्र, बिंदीदार फोटो फ्रेम और पीछे हल्का रथ-चक्र।' },
    'durga-yantra': { title: 'दुर्गा यंत्र', blurb: 'गहरे ज्यामितीय पैनल और सुनहरे कमलों से घिरा क्रीम पृष्ठ; शीर्ष पर दुर्गा का मुख, किनारे-कटा सुनहरा फोटो फ्रेम और पीछे केंद्र में षट्कोण वाला हल्का कमल-यंत्र।' },
    'parvati': { title: 'पार्वती', blurb: 'मरून भीतरी रेखा वाली सुनहरी कमल-बेल सीमा; शीर्ष पर अर्धचंद्र और कमल के साथ पार्वती, कमल-अर्धचंद्र से सजा अंडाकार फोटो फ्रेम और पीछे हल्का श्री यंत्र।' },
    'lakshmi-padma-cream': { title: 'लक्ष्मी पद्म', blurb: 'सेज-सुनहरे कमल-कोनों वाली हल्की क्रीम पृष्ठभूमि; शीर्ष पर कमल पर लक्ष्मी, फोटो के लिए सुनहरी मेहराब और पीछे बड़ा हल्का ज्यामितीय कमल।' },
    'jagannath-soft': { title: 'जगन्नाथ सॉफ्ट', blurb: 'कोनों के तारों वाली पतली सुनहरी-नेवी सीमा में हल्का क्रीम पृष्ठ; शीर्ष पर जगन्नाथ का बारीक सुनहरा रेखाचित्र, सुनहरा फोटो फ्रेम और पीछे हल्का पारंपरिक चेहरा।' },
    'saraswati-vidya': { title: 'सरस्वती विद्या', blurb: 'सुनहरी वीणा-सीमाओं वाला हल्का क्रीम पृष्ठ; शीर्ष पर पुस्तकों और कमल के साथ वीणा, हंस से सजा अंडाकार फोटो फ्रेम और पीछे वीणा बजाती सरस्वती।' },
    'shiva-ghanta': { title: 'शिव घंटा', blurb: 'सुनहरी घंटियों और अर्धचंद्रों की सीमा वाला हल्का कागज़ी पृष्ठ; शिव के अर्धचंद्र और तीसरे नेत्र से सजा मेहराबदार फोटो फ्रेम, दोनों ओर घंटियां और पीछे तेजस्वी सूर्य-किरणें।' },
    'garuda': { title: 'गरुड़', blurb: 'सुनहरी फूल-बेल सीमा वाला हल्का क्रीम पृष्ठ; बैठी देवी और लटकती घंटियों से सजा गोल फोटो फ्रेम तथा कमल मंडल में पीछे बड़ा हल्का गरुड़।' },
    'saraswati-quill': { title: 'सरस्वती लेखनी', blurb: 'लहरदार किनारों और टील मोरपंखी कोनों वाला क्रीम पृष्ठ; शीर्ष पर कमल सहित दवात और लेखनी, बहुपंखुड़ी सुनहरी फोटो मेहराब और पीछे हल्का ज्यामितीय कमल।' },
    'saraswati-pustak': { title: 'सरस्वती पुस्तक', blurb: 'हल्के हाथीदांत रंग के पृष्ठ पर खुली पुस्तक और कमल; बाईं ओर एक ऋषि-हरित कमल बेल और दाईं ओर गुलाबी-सुनहरी आयताकार फोटो चौखट।' },
    'saraswati-hamsa': { title: 'सरस्वती हंस', blurb: 'सुंदर सुनहरी पुष्प-बेल सीमा से घिरा मृदु क्रीम पृष्ठ; ऊपर ॐ और लेखनी से सजी गोल फोटो चौखट और जानकारी के पीछे कमल-मंडल में हल्का हंस।' },
    'diya-circular': { title: 'दीया वृत्त', blurb: 'दीये से सजे गोल कमल-पंखुड़ी वाले फोटो फ्रेम के चारों ओर फूलों और वाद्ययंत्रों की सीमा; पीछे हल्का कमल, गर्म कागज़ी पृष्ठ पर।' },
    'durga-simha': { title: 'दुर्गा सिंह', blurb: 'सुनहरे कमलों वाले त्रिशूल, बहु-पंखुड़ी सुनहरी फोटो मेहराब, नीचे मंदिर-स्तंभ और जानकारी के पीछे सिंह पर विराजमान दुर्गा — समृद्ध मरून मंदिर-सीमा में क्रीम पृष्ठ।' },
    'raghuveer': { title: 'रघुवीर', blurb: 'गर्म क्रीम पृष्ठ पर दोहरी किरमिज़ी सीमा और सुनहरे कोने-सूर्य; शीर्ष पर रत्नजड़ित सूर्य-धनुष-बाण का प्रतीक, अंडाकार रत्नजड़ित फोटो चौकट और जानकारी के पीछे हल्का यंत्र।' },
    'balaji-murti': { title: 'बालाजी मूर्ति', blurb: 'सुनहरे पत्तों वाली सीमा में कोमल क्रीम पृष्ठ; शीर्ष पर शंख-नामम-चक्र, गहरे लाल भीतरी भाग वाला अंडाकार फोटो फ्रेम और जानकारी के पीछे खड़े वेंकटेश्वर की बड़ी हल्की आकृति।' },
    'shri-chakra': { title: 'श्री चक्र', blurb: 'गहरे नीले खंडित फ्रेम और सुनहरे गांठों के बीच क्रीम पृष्ठ; कोनों में कमल; मस्तक पर सुनहरा मुकुट और माला; ऊपर दायीं ओर अष्टकोणीय फोटो फ्रेम; विवरण के पीछे हल्का श्री यंत्र।' },
    't2-green-lotus': { title: 'हरा कमल', blurb: 'पूरी सजावटी पृष्ठभूमि, गोल फोटो और बाईं ओर कमल-पट्टी वाली पुनर्निर्मित डिज़ाइन।' },
    't3-murugan-vel': { title: 'मुरुगन वेल', blurb: 'सजावटी कागज़ी पृष्ठभूमि, आयताकार फोटो और मोरपंख सीमा वाली पुनर्निर्मित डिज़ाइन; इसे A4 अनुपात में फिर से तैयार करना है।' }
  },
  mr: {
    'kumkum': { title: 'कुंकू', blurb: 'दुहेरी सोनेरी रेषा, कोपऱ्यांत हिऱ्यांच्या आकृती आणि मध्यभागी शीर्षके असलेली पारंपरिक चौकट. नावावर गणेश-वंदना ऐच्छिक आहे.' },
    'rangoli': { title: 'रांगोळी', blurb: 'केळीच्या पानासारख्या हिरव्या रंगातील पारंपरिक चौकट—मरूनपेक्षा वेगळा रंग हवा असलेल्या कुटुंबांसाठी.' },
    'toran': { title: 'तोरण', blurb: 'हळदी-तपकिरी आणि सोनेरी रंगांची उबदार चौकट.' },
    'ganesh-mangal': { title: 'गणेश मंगल', blurb: 'कमळाच्या मंडलात गणेश; संपर्क तपशील आणि दोन छायाचित्रांसाठी दुसरे पानही आहे.' },
    'om-shanti': { title: 'ॐ शांती', blurb: 'मध्यभागी ॐच्या मागे पसरलेले कमळ आणि गोल छायाचित्राची चौकट.' },
    'murli-manohar': { title: 'मुरली मनोहर', blurb: 'गडद निळ्या पार्श्वभूमीवर एक मोरपीस, बासरी, कदंबाची फुले आणि पीतांबराचा पिवळा रंग.' },
    'shiv-shakti': { title: 'शिवशक्ती', blurb: 'चंद्रकोरीसह त्रिशूळ आणि डमरू, रुद्राक्षाच्या माळेच्या आत.' },
    'lakshmi': { title: 'लक्ष्मी', blurb: 'कमळ आणि एक सोनेरी नाणे; वॉटरमार्कमध्ये देवीची चरणचिन्हे.' },
    'ram': { title: 'राम', blurb: 'सूर्यचक्रावर धनुष्य-बाण आणि तपशीलांच्या मागे सूर्यकिरणांचे तेजोवलय.' },
    'hanuman': { title: 'हनुमान', blurb: 'उगवत्या सूर्याच्या पार्श्वभूमीवर गदा आणि ध्वज, पानाच्या मध्यभागी.' },
    'saraswati': { title: 'सरस्वती', blurb: 'कमळावर विराजमान सरस्वती, वीणा आणि हंसाचे सोनेरी रेखाचित्र, हंसाची नक्षी असलेले कोपरे, अष्टकोनी छायाचित्र-चौकट आणि पांढऱ्या पानावर फिकट सरस्वती यंत्र.' },
    'shiva': { title: 'शिव', blurb: 'दोन्ही बाजूंच्या कडांवर नाग आणि तिसरा डोळा; तपशीलांच्या मागे नंदीची फिकट आकृती.' },
    'durga': { title: 'दुर्गा', blurb: 'दोन्ही कडांवर लाल जास्वंद आणि मंदिराच्या घंटा; मागे फिकट नवरात्री कलश.' },
    'ambabai': { title: 'अंबाबाई', blurb: 'दोन्ही कडांवर हिरव्या बांगड्या आणि नथ; कोल्हापुरी हिरव्या-सोनेरी रंगात मागे फिकट कुंकवाचा करंडा.' },
    'vitthal': { title: 'विठ्ठल', blurb: 'दोन्ही कडांवर तुळशी वृंदावन आणि वारकरी दिंडीचा ध्वज; मागे फिकट टाळ.' },
    'balaji': { title: 'तिरुपती बालाजी', blurb: 'दोन्ही कडांवर शंख आणि चक्र; तपशीलांच्या मागे फिकट नामम.' },
    'khandoba': { title: 'खंडोबा', blurb: 'दोन्ही कडांवर जेजुरीची दीपमाळ आणि खंडोबाची ढाल; मागे फिकट भंडारा.' },
    'vinayak': { title: 'विनायक', blurb: 'गुंफलेल्या सोनेरी कडेत लॉरेलच्या पानांत गणेश; तपशीलांच्या मागे फिकट गणेश मंडल.' },
    'gajanan': { title: 'गजानन', blurb: 'हस्तनिर्मित बेज कागदावर सोनेरी मंदिर-कमानी, माथ्यावर छोट्या रेषाचित्रातील गणेश आणि अंडाकृती छायाचित्र.' },
    'ekadanta': { title: 'एकदंत', blurb: 'कमळाच्या कोपऱ्यांसह दुहेरी सोनेरी चौकटीत गणेशाचे रेखाचित्र आणि कमानदार छायाचित्र-खिडकी.' },
    'siddhivinayak': { title: 'सिद्धिविनायक', blurb: 'तीन कोपऱ्यांत कमळवेली असलेले सोनेरी गणेश-रेखाचित्र आणि तपशीलांच्या मागे गणेश मंडल.' },
    'gajmukh': { title: 'गजमुख', blurb: 'गणेशाच्या मुखाचे सोनेरी रेखाचित्र, फुलांच्या वेलींचे कोपरे आणि उजव्या बाजूला लहान गणेशांची रांग.' },
    'neelkanth': { title: 'नीलकंठ', blurb: 'अग्नीच्या वर्तुळात जलरंगातील त्रिशूळ आणि डमरू, नाग-डमरू-बिल्वाची किनार आणि तपशीलांच्या मागे ध्यानस्थ शिव.' },
    'bholenath': { title: 'भोलेनाथ', blurb: 'जुन्या कागदावर अग्नीत त्रिशूळ आणि डमरू; कडेवर त्रिशूळ, डमरू, बिल्व आणि वळणदार नक्षी.' },
    'vrindavan': { title: 'वृंदावन', blurb: 'पानाभोवती मोरपीस, बासऱ्या आणि गुलाबी कमळे; वर कृष्णाचा मुकुट आणि तपशीलांच्या मागे फिकट राधा-कृष्ण.' },
    'govind': { title: 'गोविंद', blurb: 'पांढऱ्या पानावर कृष्णाचा सोनेरी मुकुट आणि बासरी, कमळ व मोरपिसांच्या कोपऱ्यांसह सेज-हिरव्या कडेत.' },
    'kodanda': { title: 'कोदंड', blurb: 'एनॅमलसारख्या सूर्यचक्रावर रामाचे धनुष्य-बाण; कडेवर धनुष्य, बाण आणि सूर्य, मागे त्यांची छाया.' },
    'dhanu': { title: 'धनु', blurb: 'सूर्यामध्ये टेराकोटा रंगाचे धनुष्य-बाण, पानावर फिकट सूर्यचक्रे आणि बारीक दुहेरी रेषा.' },
    'gajalakshmi': { title: 'गजलक्ष्मी', blurb: 'कमळावर लक्ष्मी, मरून लाटा, सजवलेले हत्ती, कलश आणि सोनेरी नाण्यांनी वेढलेली.' },
    'vithoba': { title: 'विठोबा', blurb: 'सोनेरी रेषाचित्रातील विठ्ठल, लहरी कडा असलेली छायाचित्र-चौकट आणि किल्लीच्या नक्षीचे कोपरे असलेली हिरवी-सोनेरी किनार.' },
    'sankat-mochan': { title: 'संकटमोचन', blurb: 'सूर्यकिरणांच्या पार्श्वभूमीवर पर्वत उचललेला हनुमान; जुन्या पानावर गदा आणि पर्वताच्या पट्ट्या.' },
    'sheshashayi': { title: 'शेषशायी', blurb: 'पानाच्या माथ्यावर कमळावर सोनेरी नागफणा, रत्नजडित नागमुकुटाखाली अंडाकृती छायाचित्र आणि तपशीलांच्या मागे शेषावर पहुडलेले विष्णू; जळलेल्या कडांचा कागद व कोरलेली कमळ-कळीची किनार.' },
    'kanha': { title: 'कान्हा', blurb: 'जुन्या फाटलेल्या कागदाभोवती मोर आणि पांढऱ्या फुलांच्या वेली; माथ्यावर बासरीवर मोरपीस आणि मोराने सजवलेली कोरलेली अंडाकृती छायाचित्र-चौकट.' },
    'akash': { title: 'आकाश', blurb: 'निळ्या आणि पांढऱ्या रंगांत दोन स्तंभ, बाजूला झटपट माहिती—सहज वाचता येते.' },
    'setu': { title: 'सेतू', blurb: 'गडद टील रंगातील आधुनिक मांडणी.' },
    'kshitij': { title: 'क्षितिज', blurb: 'औबर्जिन जांभळ्या रंगातील आधुनिक मांडणी.' },
    'saral': { title: 'सरळ', blurb: 'शांत सेज आणि चारकोल रंग; चौकट नाही, छायाचित्र नाही, काहीही अतिरिक्त नाही.' },
    'shuddh': { title: 'शुद्ध', blurb: 'स्लेट-निळ्या रंगातील मिनिमल मांडणी.' },
    'mayur': { title: 'मयूर', blurb: 'संपादकीय शैलीतील ठळक अक्षरे, मोराचे नाजूक चिन्ह आणि डाव्या कडेवर रंगीत पट्टी.' },
    'kamal': { title: 'कमळ', blurb: 'प्लम रंगातील प्रीमियम मांडणी.' },
    'hindi-paramparik': { title: 'हिंदी पारंपरिक', blurb: 'सुरुवातीपासून हिंदीसाठी तयार केलेली मांडणी, पानाच्या माथ्यावर झालरीची पट्टी.' },
    'marathi-paramparik': { title: 'मराठी पारंपरिक', blurb: 'सुरुवातीपासून मराठीसाठी तयार केलेली मांडणी; सर्वत्र देवनागरी अंक.' },
    't1-lakshmi-elephants': { title: 'लक्ष्मी आणि हत्ती', blurb: 'दोन हत्तींच्या मध्ये कमळावर विराजमान लक्ष्मी, कमळ-पाकळीच्या चौकटीत गोल छायाचित्र आणि मागे फिकट श्री यंत्र; टेराकोटा कडेवर सोनेरी कमळे व कलश.' },
    't4-stone-arch': { title: 'दगडी कमान', blurb: 'कोरलेली दगडी सजावटीची किनार, कमानदार छायाचित्र आणि देवतेचा कोनाडा असलेली पुनर्बांधलेली रचना.' },
    'shrinathji': { title: 'श्रीनाथजी', blurb: 'मोरपीस-टील रंगाच्या पिचवाई कडेत गायी आणि गुलाबी कमळे; माथ्यावर मोरपीस व सोनेरी टिळक, कमानदार छायाचित्र आणि तपशीलांच्या मागे फिकट कृष्ण.' },
    'murugan-vel': { title: 'मुरुगन वेल', blurb: 'मोरपीसांच्या कडेखाली उभे मुरुगन आणि त्यांचे वेल, खाचदार छायाचित्र-चौकट, तपशीलांच्या मागे फिकट पर्वतरांग व पवित्र भाला; उबदार कागदी पार्श्वभूमी.' },
    'padma-shankha': { title: 'पद्म शंख', blurb: 'माथ्यावर कमळ-मंडलातील सोनेरी शंख, डाव्या कडेने गुलाबी कमळवेल, सडपातळ गुलाब-सोनेरी छायाचित्र-चौकट आणि पांढऱ्या पानावर मागे फिकट उमललेले कमळ.' },
    'surya': { title: 'सूर्य', blurb: 'माथ्यावर सर्वदर्शी नेत्रासह सोनेरी सूर्य, गोल सूर्यकिरणांची छायाचित्र-चौकट, कोपऱ्यांत सूर्यचिन्हे आणि उबदार क्रीम पानावर मोठे फिकट सौर मंडल.' },
    'dhanalakshmi': { title: 'धनलक्ष्मी', blurb: 'कमानदार मंदिराखाली दोन हत्तींच्या मध्ये कमळावर लक्ष्मी; सोनेरी कमळ-मुकुट व पानांनी सजवलेले अंडाकृती छायाचित्र, गडद मरूनवर कलश व नाण्यांच्या माळा आणि मागे फिकट श्री यंत्र.' },
    'bajrangbali': { title: 'बजरंगबली', blurb: 'चौकटीतील छायाचित्राशेजारी गंज-रंगाच्या रेषाचित्रातील बसलेले हनुमान; तपशीलांच्या मागे द्रोणागिरीवरील फिकट गदा आणि कोपऱ्यांत मातीचे भांडे असलेली टेराकोटा किनार.' },
    'lakshmi-padma': { title: 'लक्ष्मी पद्म', blurb: 'सोनेरी रेषाचित्रातील कमळावर विराजमान लक्ष्मी, डाव्या कडेने टील-गुलाबी कमळवेल, गोल कमळ-पाकळीची छायाचित्र-चौकट आणि उबदार क्रीमवर मागे फिकट कमळतळे.' },
    'gokul': { title: 'गोकुळ', blurb: 'माथ्यावर दह्याने भरलेली मटकी आणि बासरी; सर्व बाजूंनी कमळवेलीत गायी व मोर, गोल कमळ-पाकळीची छायाचित्र-चौकट आणि क्रीमवर उबदार टेराकोटा रंगाचे फिकट मंडल.' },
    'kartikeya': { title: 'कार्तिकेय', blurb: 'कोरलेल्या दगडी छायाचित्र-खिडकीवर कांस्यरंगी मुरुगन, त्यांचा वेल आणि मोर; मागे फिकट षट्कोण आणि कांस्य साखळी-कमानी व वेल-मुखांची चारकोल किनार.' },
    'simha': { title: 'सिंह', blurb: 'कलश आणि स्वस्तिकाचा सोनेरी मंडप छायाचित्राभोवती; मोरपीस व तलवारींची गडद टील किनार आणि क्रीम पानावर मागे फिकट चालता सिंह.' },
    'trinetra': { title: 'त्रिनेत्र', blurb: 'माथ्यावर सूर्यकिरणांत सोनेरी दिव्य नेत्र, अष्टकोनी सोनेरी छायाचित्र-चौकट, नेव्ही-सोनेरी आर्ट डेको कोपरे आणि क्रीमवर मागे मोठे फिकट श्री यंत्र.' },
    'sri-yantra': { title: 'श्री यंत्र', blurb: 'माथ्यावर शंखांनी वेढलेले सोनेरी वैष्णव तिलक, वर मध्यभागी सोनेरी कंसांची छायाचित्र-चौकट, नेव्ही-सोनेरी भूमितीय कोपरे आणि क्रीमवर फिकट श्री यंत्र.' },
    'sudarshana': { title: 'सुदर्शन', blurb: 'गडद चारकोल पानावर सोनेरी उ-चिन्हे, शंख आणि चक्रांची किनार; माथ्यावर कमळावरील मुकुटधारी बालाजी, कमानदार मंदिर-चौकट आणि मागे फिकट सुदर्शन चक्र.' },
    'jagannath': { title: 'जगन्नाथ', blurb: 'पुरीच्या जगन्नाथांचा कमळे व मोरपिसांनी सजवलेला गोल डोळ्यांचा चेहरा, बहुपाकळीच्या सोनेरी कमानीत; लाल-सोनेरी फुलवेलींची किनार आणि मागे फिकट रथचक्र व ध्वज.' },
    'brahma': { title: 'ब्रह्मा', blurb: 'पूर्ण कमळावर पद्मासनात विराजमान ब्रह्मा; माथ्यावर हंसांनी वेढलेला सोनेरी स्वस्तिक-कलश, हंसमुकुटाची कमानदार छायाचित्र-चौकट, लाल कमळे आणि उबदार कागदावर मागे फिकट चारभुजा ब्रह्मा.' },
    'durga-trishul': { title: 'दुर्गा त्रिशूळ', blurb: 'फाटलेल्या कागदाच्या कडेचा गडद मरून वरचा भाग, दुर्गेचा चेहरा असलेला सोनेरी त्रिशूळ, अंडाकृती छायाचित्र-चौकट, झेंडू व त्रिशूळांची किनार आणि खाली क्रीम भागावर फिकट श्री यंत्र.' },
    'vaibhav-lakshmi': { title: 'वैभव लक्ष्मी', blurb: 'कमळावरील लक्ष्मीचे सोनेरी रेखाचित्र, कापलेल्या कोनांची छायाचित्र-खिडकी आणि तपशीलांच्या मागे फिकट श्री यंत्र; चारकोल पानावर सोनेरी आर्ट डेको चौकट.' },
    'jagannath-mandir': { title: 'जगन्नाथ मंदिर', blurb: 'वाळूच्या दगडाच्या छटांतील मंदिर-वास्तू आणि हत्तींची कोरीव पट्टी; खांबांमधील जगन्नाथांचा चेहरा, छायाचित्रासाठी मंदिर-कमान आणि मागे फिकट नक्षीदार रथचक्र.' },
    'aditya': { title: 'आदित्य', blurb: 'कोपऱ्यांत सूर्यकिरणांची नक्षी असलेली बारीक सोनेरी दुहेरी किनार आणि माथ्यावर तीन कमळांमागून उगवता सूर्य; सोनेरी सूर्यकिरणांत अंडाकृती छायाचित्र आणि मागे फिकट सौर तारा.' },
    'shankha-mandala': { title: 'शंख मंडल', blurb: 'उबदार सोनेरी-बेज पानावर देखणी सोनेरी कमळवेल; दोन सोनेरी शंखांच्या मध्ये गोल कमळ-पाकळीची चौकट आणि तपशीलांच्या मागे मोठे नक्षीदार कमळ-मंडल.' },
    'annapurna': { title: 'अन्नपूर्णा', blurb: 'टेराकोटा लाकडी शैलीच्या कडेत उबदार क्रीम पान; धान्याची पळी आणि अन्नाचे भांडे घेतलेली अन्नपूर्णा, साधी आयताकृती छायाचित्र-चौकट आणि तपशीलांच्या मागे फिकट पूर्णकलश.' },
    'kamadeva': { title: 'कामदेव', blurb: 'बारीक दुहेरी गुलाब-सोनेरी कड असलेले मऊ क्रीम कार्ड; माथ्यावर कामदेवाचे उसाचे धनुष्य व फुलांचे बाण, कोन-कापलेली छायाचित्र-चौकट आणि मागे फिकट श्री यंत्र.' },
    'balaji-namam': { title: 'बालाजी नामम', blurb: 'दगडी मंदिर-खांबांनी वेढलेले क्रीम पान; माथ्यावर शंख-नामम-चक्र, कमळाच्या आसनावर गोल सोनेरी छायाचित्र-चौकट आणि मागे मुकुटासह बालाजींचा फिकट चेहरा.' },
    'jagannath-dark': { title: 'जगन्नाथ डार्क', blurb: 'कोपऱ्यांत तारे असलेल्या भूमितीय सोनेरी आर्ट डेको कडेत गडद चारकोल पान; माथ्यावर कमळ-मेडलियनमधील जगन्नाथांचे सोनेरी रेखाचित्र, बिंदूंची छायाचित्र-चौकट आणि मागे फिकट रथचक्र.' },
    'durga-yantra': { title: 'दुर्गा यंत्र', blurb: 'गडद भूमितीय पट्ट्या आणि सोनेरी कमळांनी वेढलेले क्रीम पान; माथ्यावर दुर्गेचा चेहरा, कोन-कापलेली सोनेरी छायाचित्र-चौकट आणि मध्यभागी षट्कोण असलेले फिकट कमळ-यंत्र.' },
    'parvati': { title: 'पार्वती', blurb: 'मरून आतील रेषेसह सोनेरी कमळवेलीची किनार; माथ्यावर चंद्रकोर व कमळासह पार्वती, कमळ-चंद्रकोरीने सजवलेली अंडाकृती छायाचित्र-चौकट आणि मागे फिकट श्री यंत्र.' },
    'lakshmi-padma-cream': { title: 'लक्ष्मी पद्म', blurb: 'सेज-सोनेरी कमळ-कोपऱ्यांची मऊ क्रीम पार्श्वभूमी; माथ्यावर कमळावरील लक्ष्मी, छायाचित्रासाठी सोनेरी कमान आणि मागे मोठे फिकट भूमितीय कमळ.' },
    'jagannath-soft': { title: 'जगन्नाथ सॉफ्ट', blurb: 'कोपऱ्यांत तारे असलेल्या पातळ सोनेरी-नेव्ही कडेत मऊ क्रीम पान; माथ्यावर जगन्नाथांचे नाजूक सोनेरी रेखाचित्र, सोनेरी छायाचित्र-चौकट आणि मागे फिकट पारंपरिक चेहरा.' },
    'saraswati-vidya': { title: 'सरस्वती विद्या', blurb: 'सोनेरी वीणा-वाद्यांच्या कडांनी सजलेले मऊ क्रीम पान; माथ्यावर पुस्तके व कमळासह वीणा, हंसमुकुटाची अंडाकृती छायाचित्र-चौकट आणि मागे वीणा वाजवणारी सरस्वती.' },
    'shiva-ghanta': { title: 'शिव घंटा', blurb: 'सोनेरी घंटा आणि चंद्रकोरींच्या कडेतील मऊ कागदी पान; शिवाची चंद्रकोर व तिसऱ्या डोळ्याचा मुकुट असलेली कमानदार छायाचित्र-चौकट, दोन्ही बाजूंना घंटा आणि मागे तेजस्वी सूर्यकिरण.' },
    'garuda': { title: 'गरुड', blurb: 'देखण्या सोनेरी फुलांच्या कडेत मऊ क्रीम पान; विराजमान देवी आणि लटकत्या घंटांनी सजलेली गोल चौकट, कमळ-मंडलात मागे मोठा फिकट गरुड.' },
    'saraswati-quill': { title: 'सरस्वती लेखणी', blurb: 'लहरी कडा आणि टील मोरपीसांचे कोपरे असलेले क्रीम पान; माथ्यावर कमळासह शाईची दौत व लेखणी, बहुपाकळीची सोनेरी कमान आणि मागे फिकट भूमितीय कमळ.' },
    'saraswati-pustak': { title: 'सरस्वती पुस्तक', blurb: 'फिकट हस्तिदंती पानावर उघडे पुस्तक आणि कमळे; डावीकडे हिरवट कमळवेल व उजवीकडे गुलाबी-सोनेरी आयताकृती छायाचित्र-चौकट.' },
    'saraswati-hamsa': { title: 'सरस्वती हंस', blurb: 'देखण्या सोनेरी फूल-बेल कडेत मृदू क्रीम पान; माथ्यावर ॐ आणि लेखणीने सजवलेली गोल छायाचित्र-चौकट आणि तपशीलांच्या मागे कमळ-मंडलातील फिकट हंस.' },
    'diya-circular': { title: 'दिवा वर्तुळ', blurb: 'दिव्याने सजवलेली गोल कमळ-पाकळीची छायाचित्र-चौकट, फुले व वाद्यांच्या नक्षीची किनार आणि उबदार कागदावर मागे फिकट कमळ.' },
    'durga-simha': { title: 'दुर्गा सिंह', blurb: 'सोनेरी कमळांनी सजलेला त्रिशूळ, बहुपाकळ्यांची सोनेरी कमान, खालचे मंदिर-स्तंभ आणि तपशीलांच्या मागे सिंहावरील दुर्गेची फिकट आकृती — समृद्ध मरून मंदिर-कडेतील क्रीम पान.' },
    'raghuveer': { title: 'रघुवीर', blurb: 'उबदार क्रीम पानावर दुहेरी किरमिजी कडा आणि सोनेरी कोपऱ्यांतील सूर्य; माथ्यावर रत्नजडित सूर्य-धनुष्य-बाणाचे प्रतीक, अंडाकृती रत्नजडित छायाचित्र-चौकट आणि तपशीलांच्या मागे फिकट यंत्र.' },
    'balaji-murti': { title: 'बालाजी मूर्ती', blurb: 'सोनेरी पानांच्या कडेत मऊ क्रीम पान; माथ्यावर शंख-नामम-चक्र, गडद लाल आतील भागाची अंडाकृती छायाचित्र-चौकट आणि तपशीलांच्या मागे उभ्या वेंकटेश्वराची मोठी फिकट आकृती.' },
    'shri-chakra': { title: 'श्री चक्र', blurb: 'गडद निळ्या खंडित फ्रेम आणि सोनेरी गाठींमधे क्रीम पान; कोपऱ्यांत कमळे; मस्तकावर सोनेरी मुकुट व माळ; वर उजव्या बाजूला अष्टकोनी छायाचित्र-चौकट; तपशीलांच्या मागे धुसर श्री यंत्र.' },
    't2-green-lotus': { title: 'हिरवे कमळ', blurb: 'संपूर्ण सजावटीची पार्श्वभूमी, गोल छायाचित्र आणि डावीकडील कमळ-पट्टीसह पुनर्बांधलेली रचना.' },
    't3-murugan-vel': { title: 'मुरुगन वेल', blurb: 'सजावटीची कागदी पार्श्वभूमी, आयताकृती छायाचित्र आणि मोरपीसांची किनार असलेली पुनर्बांधलेली रचना; A4 प्रमाणात पुन्हा तयार करणे आवश्यक.' }
  }
};

export function templateMetadata(def: Pick<TemplateDef, 'slug' | 'title' | 'blurb'>, locale: DocLocale): LocalizedMetadata {
  return locale === 'en' ? { title: def.title, blurb: def.blurb } : TEMPLATE_TRANSLATIONS[locale][def.slug] ?? { title: def.title, blurb: def.blurb };
}

export function templatePreviewLocale(def: Pick<TemplateDef, 'docLocales'>, locale: DocLocale): DocLocale {
  return def.docLocales.includes(locale) ? locale : def.docLocales[0] ?? locale;
}

export function templateBySlug(slug: string): TemplateDef | undefined {
  return ALL_TEMPLATES.find((t) => t.slug === slug);
}

export function templatesForEditor(currentSlug: string, originalSlug?: string): TemplateDef[] {
  return ALL_TEMPLATES.filter((t) => !LEGACY_DUPLICATES.has(t.slug) || t.slug === currentSlug || t.slug === originalSlug);
}

export function templatesInCollection(c: Collection): TemplateDef[] {
  return TEMPLATES.filter((t) => t.collection === c);
}

export const COLLECTIONS: Array<{ id: Collection; label: string }> = [
  { id: 'traditional', label: 'Traditional' },
  { id: 'devotional', label: 'Devotional' },
  { id: 'modern', label: 'Modern' },
  { id: 'minimal', label: 'Minimal' },
  { id: 'premium', label: 'Premium' },
  { id: 'hindi', label: 'Hindi-first' },
  { id: 'marathi', label: 'Marathi-first' }
];
