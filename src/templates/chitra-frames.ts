import type { Motif } from './motifs.ts';

/**
 * The chitra templates: the owner's page designs, one row per frame.
 *
 * The frame image is the whole page (prepared by scripts/prepare-frames.ts);
 * these rows say where the photo opening and the text box sit on it, in CSS px
 * on the 794 x 1123 sheet, and which colours set the text. Measured on the
 * print copy at 4x zoom; docs/superpowers/specs/2026-10-20-chitra-frames-design.md
 * has the rules. tests/chitra-frames.test.ts holds every row to them.
 */

export const SHEET = { w: 794, h: 1123 } as const;

export type SlotShape = 'rect' | 'oval' | 'path';

export type ChitraFrame = {
  /** Whose fonts and invocation the page borrows from DEV_THEMES. */
  motif: Motif;
  paper: string;
  /** Name, headings and row labels. */
  accent: string;
  /** The line under each heading. */
  rule: string;
  /** Values. */
  ink: string;
  /** The text box, as insets from the sheet edge. */
  text: { top: number; right: number; bottom: number; left: number };
  /** The inside of the drawn photo frame. `radius` rounds a rect; `path` is
   *  relative to the slot's own top-left corner. */
  slot: { x: number; y: number; w: number; h: number; shape: SlotShape; radius?: number; path?: string };
  /** How far the drawn photo frame reaches outside the opening, in px. Default 14. */
  moulding?: number;
  /** Body font size in px. */
  size: number;
  /** Keep the complete header beside the floated photo clearance area. */
  containHeader?: boolean;
  /** A white plate behind the kicker and name, sized to the bar the prep script painted out. */
  plate?: { w: number; h: number; fill: string };
  /** Header text alignment: 'center' (default) or 'left'. Used when a photo
   *  slot sits to the right of the header zone and centred text would collide
   *  with it. */
  headerAlign?: 'center' | 'left';
  /** Max width of the header plate/name box, in CSS px. Limits how far the
   *  centred or left-aligned header can extend toward a right-side photo slot. */
  headerMaxWidth?: number;
};

export const CHITRA_FRAMES: Record<string, ChitraFrame> = {
  vinayak: {
    motif: 'ganesh',
    paper: '#FCFBF7', accent: '#7A5A1E', rule: '#B8964A', ink: '#2B2116',
    text: { top: 333, right: 78, bottom: 78, left: 78 },
    slot: { x: 559, y: 100, w: 138, h: 194, shape: 'rect' },
    size: 14
  },
  // The arch narrows above y 330, so the box starts low enough that the head,
  // set beside the oval, clears the curve.
  gajanan: {
    motif: 'ganesh',
    paper: '#F3ECE2', accent: '#7A5A1E', rule: '#C2A25A', ink: '#2B2116',
    text: { top: 282, right: 92, bottom: 91, left: 86 },
    slot: { x: 534, y: 222, w: 126, h: 182, shape: 'oval' },
    size: 14
  },
  // The design's white name bar was painted out by the prep script; the plate
  // redraws it around the kicker and name. Box bottom clears the chamfered corner.
  ekadanta: {
    motif: 'ganesh',
    paper: '#F9F9F5', accent: '#7A5A1E', rule: '#C8A75A', ink: '#2B2116',
    text: { top: 330, right: 60, bottom: 109, left: 62 },
    slot: {
      x: 504, y: 112, w: 190, h: 270, shape: 'path',
      path: 'M0 270 L0 66 Q1 54 19 50 L22 46 Q50 14 95 0 Q140 14 168 46 L171 50 Q189 54 190 66 L190 270 Z'
    },
    size: 14,
    plate: { w: 349, h: 49, fill: '#FFFFFF' },
    // Centre-aligned name plate would collide with the right-side photo slot
    // (slot x=504, text left=62, clearance 30). Left-align and cap width.
    headerAlign: 'left',
    headerMaxWidth: 504 - 62 - 30
  },
  // No border, only lotus vines in three corners: the box ends 14px above the
  // first lotus of the two bottom vines (y 840), whose bare stems run outside it.
  siddhivinayak: {
    motif: 'ganesh',
    paper: '#FCFBF7', accent: '#7A5A1E', rule: '#C2A25A', ink: '#2B2116',
    text: { top: 262, right: 76, bottom: 297, left: 76 },
    slot: { x: 538, y: 76, w: 191, h: 268, shape: 'rect' },
    size: 14
  },
  // Seated Shiva behind the details is watermark; the box sits inside the icon border.
  neelkanth: {
    motif: 'mahadev',
    paper: '#FCF6E4', accent: '#6B1F1F', rule: '#A0522D', ink: '#2A1712',
    text: { top: 382, right: 70, bottom: 72, left: 72 },
    slot: { x: 586, y: 101, w: 120, h: 166, shape: 'rect' },
    size: 14
  },
  // The parchment's darker edges are art: the box stays inside the icon border.
  bholenath: {
    motif: 'shiv',
    paper: '#F9EBD0', accent: '#6E3B1E', rule: '#A6764F', ink: '#2A1A10',
    text: { top: 340, right: 96, bottom: 92, left: 94 },
    slot: { x: 542, y: 108, w: 154, h: 202, shape: 'rect' },
    size: 14
  },
  // The peacock border is the thickest drawn edge: a narrow box, and the lace
  // ring round the oval is 26px wide.
  vrindavan: {
    motif: 'krishna',
    paper: '#F8F6E4', accent: '#2E5B3A', rule: '#C2A25A', ink: '#22261E',
    text: { top: 290, right: 133, bottom: 122, left: 133 },
    slot: { x: 543, y: 139, w: 133, h: 180, shape: 'oval' },
    moulding: 26,
    size: 14
  },
  // Full width; the box ends above the feather and lotus in each bottom corner.
  govind: {
    motif: 'krishna',
    paper: '#F6F7F1', accent: '#3F5B47', rule: '#B8973E', ink: '#232A24',
    text: { top: 310, right: 56, bottom: 147, left: 56 },
    slot: { x: 561, y: 71, w: 160, h: 208, shape: 'rect', radius: 16 },
    size: 14
  },
  // Ram's silhouette behind the details is watermark; the box sits inside the inner rule.
  kodanda: {
    motif: 'ram',
    paper: '#F9F6EA', accent: '#2A3F73', rule: '#B8964A', ink: '#2A2116',
    text: { top: 368, right: 94, bottom: 125, left: 94 },
    slot: { x: 543, y: 131, w: 147, h: 206, shape: 'rect' },
    size: 14
  },
  // The photo is the raised grey card; its shadow is the moulding. Box bottom
  // clears the rounded inner corners.
  dhanu: {
    motif: 'ram',
    paper: '#F1E9DB', accent: '#9A4A2A', rule: '#C27A55', ink: '#2E2219',
    text: { top: 215, right: 51, bottom: 85, left: 50 },
    slot: { x: 557, y: 70, w: 161, h: 214, shape: 'rect' },
    size: 14
  },
  // The column of small Ganeshas on the right is watermark; text may sit over it.
  gajmukh: {
    motif: 'ganesh',
    paper: '#FBF8E9', accent: '#7A5A1E', rule: '#C2A25A', ink: '#2B2116',
    text: { top: 352, right: 74, bottom: 107, left: 74 },
    slot: { x: 557, y: 117, w: 154, h: 205, shape: 'rect' },
    size: 14
  },

  // Lakshmi on her lotus, framed by maroon waves, elephants, kalash and gold coins.
  // Box ends above the kalash row. Cropped from grey backdrop in prep.
  // TODO: measure text box and slot from prepared print copy at 4x zoom.
  gajalakshmi: {
    motif: 'lakshmi',
    paper: '#F6F3E6', accent: '#7A1F22', rule: '#B8892E', ink: '#2B1416',
    text: { top: 344, right: 105, bottom: 120, left: 105 },
    slot: { x: 534, y: 130, w: 139, h: 184, shape: 'rect' },
    size: 14
  },

  // Vitthal in gold line, scalloped portrait frame, green/gold border with key-pattern corners.
  // TODO: measure text box and slot from prepared print copy at 4x zoom.
  vithoba: {
    motif: 'vitthal',
    paper: '#F4EDDA', accent: '#1F4A3A', rule: '#B8964A', ink: '#1E2A22',
    text: { top: 351, right: 70, bottom: 120, left: 70 },
    slot: {
      x: 548, y: 125, w: 145, h: 195, shape: 'path',
      path: 'M0 195 L0 48 Q1 29 23 19 L27 14 Q73 0 118 14 Q141 29 145 48 L145 195 Z'
    },
    size: 14
  },

  // Hanuman carrying mountain against sunburst, gada/mountain bands across aged page.
  // Box sits inside the icon border.
  // TODO: measure text box and slot from prepared print copy at 4x zoom.
  'sankat-mochan': {
    motif: 'hanuman',
    paper: '#F7EBCE', accent: '#8A3B12', rule: '#B5652E', ink: '#2B1A0C',
    text: { top: 392, right: 80, bottom: 100, left: 80 },
    slot: { x: 588, y: 165, w: 153, h: 197, shape: 'rect' },
    size: 14
  },

  // Vishnu reclining on Shesha (Sheshashayi). Burnt torn-edge parchment on white,
  // carved gold-and-brown wave scroll with inward lotus buds, gold five-hooded
  // naga over a lotus at the head, oval photo opening top-right under a jewelled
  // cobra crown with a looped snake tail below, faint Vishnu-on-Shesha watermark
  // in the middle. Source image_f627742.jpg (896 x 1200, ratio 0.7467, +5.6% off
  // A4). Generator sparkle (four-point logo, bottom-right ~x 838, y 1140 source)
  // painted out by mirroring the bottom-left corner with feathering; border
  // corner rebuilt underneath. Canvas extended with pure white to A4 ratio
  // (~33px top/bottom at source scale), then uniform Lanczos scale 1506/896 to
  // 1506 x 2017 centred on a 1588 x 2246 white canvas (~20.5 CSS px sides,
  // ~57 CSS px top/bottom). Light unsharp mask; upscaled, not sharper.
  // Slot = inside of the drawn oval rim, measured on the print copy at 4x zoom
  // (2 print px = 1 CSS px): opening print x≈1160-1350, y≈390-630 -> CSS
  // x≈580, y≈195, w≈95, h≈120. The cobra crown reaches above the opening and
  // the snake tail reaches below it; the slot covers the inner rim only.
  // Moulding 30 = largest reach of the drawn frame toward the text (below and
  // left of the opening), measured at 4x zoom; the snake tail bottom is the
  // governing reach.
  // Strategy B (Strategy A fails npm run fit on the maximum load: en overflows
  // by ~133px at size 14). Text box starts below the naga emblem (emblem tail
  // bottom at CSS y≈284; text.top=295 gives 11px clearance) and lets slotSpacer
  // clear the oval. Head (invocation, kicker, name) centres under the emblem in
  // the width left of the float; body (clear: both) starts below the float.
  // slot bottom + clearance = 315 + 46 = 361 > text.top (295) so spacer is
  // non-null: {w: 155, h: 66}. slot.x - clearance - text.left = 580-46-108 =
  // 426px >= 300px floor beside the photo.
  // Text box clears innermost bud tips + 8px: left bud tip at CSS x≈94-100
  // (text.left=108), right bud tip at CSS x≈697-701 (text.right=105), bottom
  // bud tip at CSS y≈980-996 (text.bottom=140; box bottom at CSS y=983, 8-16px
  // clear of the highest bud at y≈980).
  // Colours sampled from the art: paper #F0DFB5, accent #7A5A1E (4.79:1 vs
  // paper), rule #C2A25A, ink #2B2116 (11.4:1 vs paper). No new colours.
  // Size 13 (repo floor; fit evidence shows it is needed for the maximum load
  // in en/hi/mr). Line height 1.18, name 26px, section margin 3px — scoped in
  // chitra.tsx following the annapurna/kamadeva/balaji-namam/jagannath-dark
  // pattern.
  sheshashayi: {
    motif: 'narayan',
    paper: '#F0DFB5', accent: '#7A5A1E', rule: '#C2A25A', ink: '#2B2116',
    text: { top: 295, right: 105, bottom: 140, left: 108 },
    slot: { x: 580, y: 195, w: 95, h: 120, shape: 'oval' },
    moulding: 30,
    size: 13
  },
  't1-lakshmi-elephants': {
    motif: 'lakshmi',
    paper: '#F5F2EA', accent: '#8A5A2A', rule: '#8A5A2A', ink: '#3A2418',
    text: { top: 390, right: 110, bottom: 100, left: 110 },
    slot: { x: 503, y: 180, w: 152, h: 159, shape: 'oval' },
    moulding: 28,
    size: 14
  },
  // Shrinathji Pichwai: cusped arched window at top right (navy empty state, must be
  // fully covered by photo — no navy hairline at any edge at 400% zoom). Slot path
  // traces the inner navy opening edge; moulding measured from gold frame + ledge.
  shrinathji: {
    motif: 'krishna',
    paper: '#FFF5DE', accent: '#0E6B6F', rule: '#B8903A', ink: '#2C1E15',
    text: { top: 360, right: 80, bottom: 120, left: 80 },
    slot: { x: 550, y: 100, w: 165, h: 230, shape: 'path',
      path: 'M 14 218 L 14 120 L 20 74 L 26 57 L 33 52 L 39 43 L 46 42 L 52 38 L 58 33 L 71 31 L 81 25 L 90 29 L 103 33 L 110 35 L 116 38 L 122 42 L 135 54 L 142 68 L 145 74 L 151 113 L 151 218 L 14 218 Z' },
    moulding: 10,
    size: 14
  },
  // Murugan standing with the Vel under a peacock-feather border; notched
  // portrait frame top-right; faint mountain range with the sacred spear
  // behind the details. Text box starts below the Murugan emblem (10px clear)
  // and slotSpacer clears the photo frame which reaches into the text box.
  // Slot measured on print copy at 4x zoom: inside edge of drawn frame.
  'murugan-vel': {
    motif: 'murugan',
    paper: '#F2E6C9', accent: '#8A5A30', rule: '#C2A25A', ink: '#2B2116',
    text: { top: 290, right: 78, bottom: 78, left: 78 },
    slot: { x: 540, y: 160, w: 142, h: 186, shape: 'rect' },
    moulding: 28,
    size: 14
  },

  // Padma Shankha (padma-shankha): golden conch (Shankha) in a lotus/sunburst
  // mandala at top centre, soft pink lotus vine down the left edge, a faint
  // full-bloom lotus watermark in the lower centre, a slender vertical rectangle
  // photo frame with thin double rose-gold border and leaf accents at top right.
  // Sparkle removed by mirror repair; mockup background cropped away.
  'padma-shankha': {
    motif: 'shankha',
    paper: '#FFFEF9', accent: '#9A5A20', rule: '#C2A25A', ink: '#2B2116',
    text: { top: 350, right: 70, bottom: 100, left: 190 },
    slot: { x: 584, y: 55, w: 163, h: 212, shape: 'rect' },
    moulding: 12,
    size: 14
  },
  surya: {
    motif: 'surya',
    paper: '#F8F0DC',
    accent: '#9A5A20',
    rule: '#C2A25A',
    ink: '#2B2116',
    text: { top: 340, right: 78, bottom: 92, left: 78 },
    slot: { x: 552, y: 150, w: 141, h: 142, shape: 'oval' },
    moulding: 30,
    size: 14
  },
  // Dhanalakshmi: deep-maroon cusped arch with gold kalash, coin garlands,
  // Lakshmi seated on lotus between elephants, oval portrait framed by gold
  // lotus crown and leaf ornament, faint Sri Yantra watermark.
  // Sparkle rebuilt from mirror of bottom-left; no crop needed.
  dhanalakshmi: {
    motif: 'lakshmi',
    paper: '#F5EDD5',
    accent: '#5A0E14',
    rule: '#B8964A',
    ink: '#2B1416',
    text: { top: 340, right: 70, bottom: 100, left: 78 },
    slot: { x: 550, y: 243, w: 124, h: 174, shape: 'oval' },
    moulding: 30,
    size: 14
  },
  // Bajrangbali: Hanuman seated in meditation with gada, rectangle photo window
  // top right, gada-over-Dronagiri watermark, terracotta chevron border with
  // clay pots in each corner. Generator sparkle removed; corner rebuilt from
  // mirror of bottom-left. Text box uses strategy B: starts below the seated
  // figure (lowest point y≈288 CSS + 8px = 296), so the header (invocation,
  // kicker, name) centres under the figure beside the window; slotSpacer clears
  // the window; body starts below the window. Window slot measured at the hard
  // inner edge of the drawn rust frame so a photo covers the baked inner shadow.
  // Moulding ≈14 CSS px (default). Figure centre x≈278 sits left of page centre 397.
  // Paper #fdfcf5 sampled from the art's outer margin; accent #7B3F2A (7.89:1),
  // rule #A05A32 (6.0:1, darkened from sampled #B8613F which was 4.24:1),
  // ink #2A1A10 (16.29:1).
  bajrangbali: {
    motif: 'hanuman',
    paper: '#fdfcf5',
    accent: '#7B3F2A',
    rule: '#A05A32',
    ink: '#2A1A10',
    text: { top: 296, right: 74, bottom: 39, left: 75 },
    slot: { x: 500, y: 117, w: 183, h: 248, shape: 'rect' },
    size: 14,
    // Centre-aligned name collides with the right-side photo slot
    // (slot x=500, text left=75, clearance 30).
    headerAlign: 'left',
    headerMaxWidth: 500 - 75 - 30
  },
  // Lakshmi Padma (new): Goddess Lakshmi seated on a lotus in golden linework,
  // rich left-side lotus vine in teal and pink, circular lotus-petal portrait frame
  // (oval, equal w/h) at top-right with ~28 px moulding, faint lotus pond watermark.
  // Sparkle removed by mirror repair (box 744,1112,94,92). Strategy A: text starts
  // below lowest petal + 16 px (top=290) so head clears frame; no float spacer.
  // Colours sampled from art: paper #F5F0DD (384k px dominant), accent #A05A2C
  // (4.61:1 vs paper, bright gold), ink #2B2116 (13.81:1), rule same gold.
  'lakshmi-padma': {
    motif: 'lakshmi',
    paper: '#F5F0DD',
    accent: '#A05A2C',
    rule: '#A05A2C',
    ink: '#2B2116',
    text: { top: 290, right: 55, bottom: 100, left: 270 },
    slot: { x: 560, y: 100, w: 140, h: 140, shape: 'oval' },
    moulding: 28,
    size: 14
  },
  // Gokul (krishna pastoral): matka overflowing with curd and a horizontal
  // bansuri with hanging tassel at the head, continuous folk-style lotus vines
  // with white cows (decorative collars/spots) and peacocks down left, right and
  // bottom borders, a large very faint multi-layered lotus mandala centred,
  // a perfect circular lotus-petal portrait frame at top-right (equal w/h),
  // and a clean cream paper. Source 864x1232; sparkle rebuilt from mirror of
  // bottom-left corner; A4 ratio reached by contain-fit with cream padding.
  // Strategy A: text starts below lowest petal + 16 px clearance (top=315),
  // so invocation/kicker/name sit centred under the matka-flute group without
  // any float spacer. Moulding ≈26 px measured at 4x zoom. Colours sampled
  // from art: paper #FFE8D0 (dominant cream margin), accent #9A4825
  // (deep terracotta, 5.32:1 vs paper), ink #2B2116 (very dark brown, 16:1),
  // rule #8B4A2E (5.68:1).
  gokul: {
    motif: 'krishna',
    paper: '#FFE8D0',
    accent: '#9A4825',
    rule: '#8B4A2E',
    ink: '#2B2116',
    text: { top: 315, right: 152, bottom: 92, left: 152 },
    slot: { x: 574, y: 62, w: 168, h: 168, shape: 'oval' },
    moulding: 26,
    size: 14
  },
  // Trinetra: Golden Divine Eye (Trinetra) in sunburst at head, geometric
  // Art Deco navy/gold frame, large faint Sri Yantra watermark, octagonal
  // photo opening top-right with double gold border, cream paper. Sparkle rebuilt
  // by mirror of bottom-left; no crop needed. Strategy A verified.
  trinetra: {
    motif: 'trinetra',
    paper: '#F4F1E5',
    accent: '#9A5A20',
    rule: '#B8964A',
    ink: '#2B2116',
    text: { top: 364, right: 90, bottom: 92, left: 90 },
    slot: {
      x: 554, y: 103, w: 165, h: 231, shape: 'path',
      path: 'M 28 0 L 137 0 L 165 28 L 165 203 L 137 231 L 28 231 L 0 203 L 0 28 Z'
    },
    moulding: 14,
    size: 14
  },
  // Saraswati (new chitra frame): Goddess Saraswati seated on lotus with veena
  // and swan in golden linework, elegant swan corner ornaments, double gold border,
  // faint Saraswati yantra watermark, octagonal double-gold photo opening top-right.
  // Strategy A verified: spacer null when text.top >= 345 (slot bottom 315 + 30 clearance).
  saraswati: {
    motif: 'saraswati',
    paper: '#FFF9F5',
    accent: '#8A6A18',
    rule: '#C2A25A',
    ink: '#2B2116',
    text: { top: 387, right: 78, bottom: 92, left: 78 },
    slot: {
      x: 514, y: 111, w: 178, h: 246, shape: 'path',
      path: 'M 34 0 L 144 0 L 178 34 L 178 212 L 144 246 L 34 246 L 0 212 L 0 34 Z'
    },
    moulding: 14,
    size: 14
  },
  // Sri Yantra: Golden Vaishnava tilak (Urdhva Pundra) with flanking shankhas
  // at head, geometric Art Deco navy-and-gold frame, large faint Sri Yantra
  // watermark, cream paper, upper-centre gold-bracketed rectangle opening.
  // Sparkle rebuilt; art scaled 1.30 so dark frame clears 20 CSS px.
  // Simha (new chitra frame): Golden architectural pavilion with kalash and
  // Swastik framing a vertical rectangle photo opening upper-centre, large
  // faint walking lion watermark behind details, deep teal border with gold
  // peacock feathers and swords. Sparkle rebuilt from mirror; art scaled 1.35.
  // The drawn white opening spans x=516..726, y=330..624 on the 1240×1754
  // print copy. The pavilion projects about 73 CSS px to its left; text starts
  // below the opening plus that moulding and the standard 16px clearance.
  simha: {
    motif: 'simha',
    paper: '#FDFCF5',
    accent: '#9A5A20',
    rule: '#9A6A2A',
    ink: '#2B2116',
    text: { top: 490, right: 120, bottom: 52, left: 120 },
    slot: { x: 330, y: 211, w: 135, h: 189, shape: 'rect' },
    moulding: 73,
    size: 13
  },
  'sri-yantra': {
    motif: 'narayan',
    paper: '#F5EDD5',
    accent: '#7A5A1E',
    rule: '#B8964A',
    ink: '#2B2116',
    text: { top: 420, right: 145, bottom: 92, left: 145 },
    slot: { x: 318, y: 183, w: 159, h: 204, shape: 'path',
      path: 'M 25 0 L 134 0 L 134 16 L 159 16 L 159 188 L 134 188 L 134 204 L 25 204 L 25 188 L 0 188 L 0 16 L 25 16 Z' },
    moulding: 14,
    size: 14
  },
  // Kartikeya (new chitra frame, R11): Murugan standing with the vel, peacock
  // beside him, carved stone portrait window top-right, faint Shatkona watermark,
  // charcoal bronze border with chain arches and vel heads. Sparkle rebuilt
  // from mirror of bottom-left; art scaled 1.36 for 20 CSS px white margin.
  // Opening (recess inner edge): CSS x 549-650, y 169-332 (print 855-1014, 264-519);
  // frame outer bottom y=364 CSS (print y=568); lower statue line y=337 CSS (print y=462);
  // text starts below frame bottom +16 (top ≈ 389 CSS). Moulding ≈ 52 CSS (largest
  // reach above opening, measured from source 60 px above / 1.36 scale / 1240*794).
  kartikeya: {
    motif: 'murugan',
    paper: '#F5EFE3',
    accent: '#735533',
    rule: '#8A5A30',
    ink: '#2B2116',
    text: { top: 420, right: 100, bottom: 92, left: 100 },
    slot: { x: 552, y: 173, w: 95, h: 160, shape: 'rect', radius: 0 },
    moulding: 52,
    size: 14
  },
  // Sudarshana (new chitra frame): dark charcoal field (#2e3233) bordered by gold
  // U-marks, conches and chakras running to all four edges; Balaji's crowned face on
  // a lotus at the head; an ornate cusped arched temple frame top-right; a large faint
  // Sudarshana Chakra watermark centred on the page. Source 896 x 1200 upscaled 1.313x
  // (Lanczos) and centred on a pure white 1240 x 1754 canvas so the outermost drawn
  // pixel clears 20 CSS px on every side (measured 20.5 CSS px sides, 57 CSS px top/
  // bottom). Generator sparkle (bottom-right) painted out by mirroring the bottom-left
  // corner; verified clean at 400%. Balaji emblem and Sudarshana Chakra untouched.
  // Slot traces the inner edge of the drawn arch (measured on the print copy at 4x):
  // cusped top, near-vertical sides with pillars, flat bottom.
  // Text begins at y=420, below the slot bottom (374) plus 30px moulding and
  // the standard 16px clearance, so the header needs no float spacer.
  // Colours sampled from the art: paper #2e3233, accent #e4cf98 (8.44:1 vs paper),
  // rule #e4cf98, ink #f5f1e8 (11.5:1 vs paper).
  sudarshana: {
    motif: 'balaji',
    paper: '#2e3233',
    accent: '#e4cf98',
    rule: '#e4cf98',
    ink: '#f5f1e8',
    text: { top: 420, right: 78, bottom: 90, left: 78 },
    slot: { x: 541, y: 186, w: 113, h: 188, shape: 'path',
      path: 'M 0 188 L 0 30 L 1 20 L 5 10 L 14 0 L 102 0 L 109 10 L 112 20 L 113 30 L 113 188 L 0 188 Z' },
    moulding: 30,
    size: 14
  },
  // Brahma (new chitra frame): warm parchment with red lotus and hanging temple
  // bell borders, golden kalash with Swastika flanked by swans at the head, ornate
  // arched swan-crowned gold frame for the portrait at top right, faint four-armed
  // Lord Brahma seated on a lotus watermark behind the details. Sparkle rebuilt
  // by mirror of bottom-left; art scaled 1.36 so outermost drawn pixel clears
  // 20 CSS px on every side; margin filled with sampled parchment (#F5EDD5).
  // Slot path traces the inner gold edge of the arched opening; moulding ≈ 30 CSS
  // px (largest reach at top from swan crown, measured from reference). Strategy A:
  // text starts below frame bottom + 16 px (top ≈ 360 CSS) so header clears the
  // kalash–swan group; no float spacer needed since slot bottom (310) < text.top (360).
  // Colours: paper #F5EDD5 (cream parchment), accent #7A1F22 (maroon, 4.61:1 vs
  // paper — within 4.5:1 threshold; darkened slightly from art's deeper maroon
  // to meet contrast), rule #B8964A (gold, 4.94:1), ink #2B2116 (13.8:1).
  brahma: {
    motif: 'brahma',
    paper: '#F5EDD5',
    accent: '#7A1F22',
    rule: '#8A5A30',
    ink: '#2B2116',
    text: { top: 360, right: 115, bottom: 92, left: 115 },
    slot: { x: 559, y: 117, w: 150, h: 194, shape: 'path',
      path: 'M 0 194 L 0 62 Q 10 14 75 0 Q 140 14 150 62 L 150 194 Z' },
    moulding: 30,
    size: 14
  },
  // Jagannath: measured on the rescaled 1240x1754 print copy. The figure ends
  // at y≈355; the header starts at 366 and stays beside the portrait. The
  // inner border is x≈90..704 and ends near y=1027, leaving 14px clearance.
  // The scalloped path follows the pale opening; its upper ornament extends
  // approximately 38 CSS px above the opening.
  jagannath: {
    motif: 'jagannath',
    paper: '#F9F2E0',
    accent: '#8A2A1C',
    rule: '#B8964A',
    ink: '#2B2116',
    text: { top: 366, right: 104, bottom: 113, left: 104 },
    slot: {
      x: 498, y: 155, w: 158, h: 226, shape: 'path',
      path: 'M77.7 0.6 L81.5 1.9 L87.3 5.1 L95.6 7 L99.4 8.9 L102.6 12.1 L102.6 13.4 L103.3 14 L103.3 15.9 L103.9 16.6 L114.8 16.6 L116.1 17.9 L119.9 22.3 L119.9 24.3 L120.6 24.9 L120.6 26.8 L121.2 27.5 L130.2 28.1 L131.4 28.8 L135.3 33.2 L135.3 35.2 L135.9 35.8 L135.9 39.6 L136.6 40.3 L140.4 40.9 L144.2 42.8 L146.2 45.4 L146.8 46.7 L146.8 48.6 L147.4 49.2 L147.4 51.2 L146.8 51.8 L146.8 55 L146.2 55.6 L146.2 56.9 L151.3 59.5 L153.8 62 L153.8 62.7 L154.5 63.3 L154.5 65.9 L155.1 66.5 L154.5 67.8 L154.5 70.4 L153.8 71 L153.8 72.3 L149.4 80.6 L149.4 82.5 L148.7 83.2 L148.7 88.3 L149.4 88.9 L149.4 90.9 L150.6 92.1 L150.6 92.8 L153.2 95.3 L157.1 97.9 L157.1 224 L157.1 224.7 L0.8 224.7 L0.8 224 L0.8 97.3 L5.9 94.1 L5.9 93.4 L7.2 92.1 L8.5 89.6 L8.5 87.7 L9.1 87 L9.1 85.1 L8.5 84.5 L8.5 81.3 L6.6 78.1 L6.6 77.4 L5.9 76.8 L4.7 73.6 L3.4 71.6 L3.4 70.4 L2.7 69.7 L2.7 64.6 L3.4 64 L3.4 62.7 L5.3 60.1 L11.7 56.9 L11.1 55.6 L11.1 53.7 L10.4 53.1 L10.4 48 L11.1 47.3 L11.1 46 L13.6 42.8 L15.5 41.6 L21.3 39.6 L21.3 36.4 L23.9 30.7 L27.7 28.1 L36.7 27.5 L37.3 26.2 L37.3 23.6 L38 23 L38.6 21.1 L41.8 17.9 L43.1 17.2 L53.3 16.6 L54.6 14.7 L54.6 13.4 L55.9 11.5 L55.9 10.8 L57.2 10.2 L58.4 8.9 L62.3 7 L70.6 5.1 L76.4 1.9 Z'
    },
    moulding: 38,
    size: 13,
    containHeader: true
  },
  // Durga Trishul: the torn edge reaches y≈367, so text starts at 381;
  // the cream field's x≈67..728 sides and y≈1049 bottom leave 14px clearance.
  // The oval includes the opening's soft inner shadow; its filigree reaches
  // approximately 48px beyond the opening at top and bottom.
  'durga-trishul': {
    motif: 'durga',
    paper: '#FEF9E5',
    accent: '#9A5A20',
    rule: '#C2A25A',
    ink: '#2B2116',
    text: { top: 381, right: 80, bottom: 88, left: 80 },
    slot: { x: 565, y: 128, w: 132, h: 172, shape: 'oval' },
    moulding: 48,
    size: 13
  },
  // The inner white octagon starts at x≈55/739 CSS; 14px side clearance
  // yields x=70..724. The lower diagonals reach these sides near y=950;
  // y=929 keeps at least 14px perpendicular clearance. Figure ends near y=282.
  // The portrait opening was traced on the 1588px print at 4x; the outer
  // gold frame reaches roughly 20 CSS px beyond its white panel.
  'vaibhav-lakshmi': {
    motif: 'lakshmi',
    paper: '#2B2F30', accent: '#D9B866', rule: '#B8963E', ink: '#EFE8D6',
    text: { top: 292, right: 70, bottom: 194, left: 70 },
    slot: {
      x: 500, y: 100.5, w: 193, h: 252, shape: 'path',
      path: 'M33 0 L160 0 L193 34 L193 219 L160 252 L33 252 L0 219 L0 34 Z'
    },
    moulding: 20,
    size: 14,
    // Centre-aligned name collides with the right-side photo slot
    // (slot x=500, text left=70, clearance 36).
    headerAlign: 'left',
    headerMaxWidth: 500 - 70 - 36
  },
  // Draft fallback geometry, transformed from the default-scale measurements;
  // the fallback print must be remeasured before this row can be delivered.
  kanha: {
    motif: 'krishna',
    paper: '#FAEACC', accent: '#6B4A22', rule: '#B08A3C', ink: '#2B2016',
    text: { top: 317, right: 140, bottom: 209, left: 136 },
    slot: { x: 608, y: 112, w: 115, h: 147, shape: 'oval' },
    moulding: 41,
    size: 13
  },
  // Jagannath Mandir (new chitra frame, R2/R8): Lord Jagannath of Puri in stone
  // temple architecture — carved stone relief face between pillars, elephant
  // frieze at the bottom, cusped stone arch portrait opening top-right, faint
  // chariot wheel watermark centred. Source 896 x 1200 upscaled 1.681x (Lanczos
  // + light unsharp) and centred on a pure white 1588 x 2246 canvas so the
  // outermost drawn pixel clears 20 CSS px on every side (side margin ~20.5 CSS
  // px, top/bottom ~57 CSS px). Generator sparkle (four-point logo, bottom right
  // over the elephant frieze) painted out by feathered mirror of an adjacent
  // frieze section; verified clean at 400%. Stone face, chariot wheel and
  // elephant frieze untouched.
  // Slot traces the inner edge of the drawn cusped arch (measured on the print
  // copy at 4x zoom): cusped top pinching to a single apex, near-vertical sides
  // with pillars, flat bottom. Moulding ~24 CSS px (largest reach, right pillar
  // outer edge minus opening inner edge, measured at CSS y=300).
  // Text box strategy A: top = slot bottom (381) + moulding (20) + 16px
  // clearance = 417, so the header centres under the stone Jagannath face.
  // Bottom = 161 to clear the elephant frieze top (CSS y≈970) by 8px.
  // Left/right = 116/104 to clear the pillar inner edges (CSS x≈107/686) by
  // 8px. Moulding ~20 CSS px (largest stone reach past the opening measured on
  // the print copy at CSS y=300: stone starts at CSS x≈630, opening ends at
  // CSS x≈628).
  // Colours sampled from the art: paper #F0E6D0, accent #8A5A30 (4.66:1 vs
  // paper), rule #7A5A30 (5.02:1), ink #2B2116 (13.15:1).
  'jagannath-mandir': {
    motif: 'jagannath',
    paper: '#F0E6D0',
    accent: '#8A5A30',
    rule: '#7A5A30',
    ink: '#2B2116',
    text: { top: 417, right: 104, bottom: 161, left: 116 },
    slot: {
      x: 498, y: 155, w: 158, h: 226, shape: 'path',
      path: 'M 11 215 L 11 95 L 14 85 L 19 75 L 27 65 L 33 55 L 42 53 L 47 48 L 59 45 L 66 40 L 67 39 L 77 40 L 82 45 L 95 48 L 101 53 L 107 55 L 115 65 L 124 75 L 129 85 L 130 95 L 130 215 L 11 215 Z'
    },
    moulding: 20,
    size: 14
  },
  // Aditya (new chitra frame, R11): radiant rising sun over three lotuses at the
  // head, an oval portrait framed by a golden sunburst (glory) top-right, a
  // large faint multi-pointed solar star behind the details, and a thin double
  // gold border with concave scallops plus corner sunbursts. Source 896 x 1200
  // (ratio 0.7467); uniform scale 1.681 (Lanczos + light unsharp), centred on a
  // pure white 1588 x 2246 canvas — side margins ~41 print px (~20.5 CSS px),
  // top/bottom ~114 print px (~57 CSS px). The source carries NO generator
  // sparkle: the bottom-right corner was compared against a mirrored
  // bottom-left corner at 4x and the full image was scanned — the BR corner's
  // sunburst is drawn brighter by the generator and is ART, left untouched.
  // Slot measured on the print copy at 4x zoom (2 image px = 1 CSS px): the
  // opening INSIDE the innermost gold rim, an ellipse — left rim inner edge
  // x=1050 print, right x=1322, top y=361, bottom y=722. CSS: x=525, y=180,
  // w=136, h=181.
  // Strategy B (strategy A forced the header below the rays at y=400 CSS and
  // still overflowed the absolute maximum load): the text box starts 10px
  // below the emblem's lowest painted pixel (y=583 print = 291.5 CSS), and
  // the float reserves the oval + sunburst zone beside the header; the body
  // clears it with clear:both. slotSpacer returns a 114px float.
  // Left/right = 86 (double gold border's inner rules end at x=142 print
  // = 71 CSS; 14px clearance). bottom = 125 (inner rule top edge y=2026
  // print = 1013 CSS; 14px clearance). top is deliberately below the
  // emblem, not centred; moulding 39 = largest ray reach toward the text
  // (below 78/2 = 39; left 75/2 = 37.5; the top reach is 85/2 = 42).
  // size 13 (the repo's floor, used with fit evidence) and dense Aditya-only
  // settings in chitra.tsx (lineHeight 1.24, name 26px, section spacing 5px)
  // — scoped to this slug in the pattern of the existing simha case — are
  // what let the absolute maximum load (all optional fields, four siblings,
  // three education rows, ~150-char expectations) fit exactly 1123px in
  // en, hi and mr; without them English overflows by ~45px.
  // Colours sampled from the art: paper #FBF1D8 (the dominant cream); accent
  // #84601F (5.08:1 vs paper, darkened from sampled #9C7C3C at 3.48:1 within
  // the same hue family); rule #9C7C3C (sampled inner gold); ink #542C14
  // (10.7:1 vs paper, sampled from the border's dark rule).
  aditya: {
    motif: 'aditya',
    paper: '#FBF1D8',
    accent: '#84601F',
    rule: '#9C7C3C',
    ink: '#542C14',
    text: { top: 302, right: 86, bottom: 125, left: 86 },
    slot: { x: 525, y: 180, w: 136, h: 181, shape: 'oval' },
    moulding: 39,
    size: 13
  },
  // Shankha Mandala (new chitra frame, R2/R4/R8): twin golden conches flank a
  // centred circular lotus-petal portrait frame at the head, a large faint
  // lotus mandala behind the details, inside a gold lotus-vine border on warm
  // golden-beige paper. Source 896 x 1200; generator sparkle rebuilt from the
  // mirrored bottom-left corner; uniform scale 1.6808 on a pure white
  // 1588 x 2246 canvas (20.5 CSS px sides, 57 CSS px top/bottom). The opening
  // is the inside of the innermost gold rim: CSS 333.5..461.5 x 167..295
  // (127 px circle; the 128 px oval covers the rim's antialiased inner edge so
  // no beige hairline survives). The petal ring reaches 28 CSS px past the
  // opening (33 source px measured at 4x), so text.top = slot bottom 295 + 28
  // + 16 = 339. The box sits 8px inside the inner gold rule (left 98, right 99)
  // and 8px above it (bottom 133). Colours sampled from the art: paper #E7D3AB
  // (median of the text zone); accent #5E3F10, darkened from the conch's deep
  // gold #82622D (3.83:1) to 6.52:1 vs paper and 4.70:1 vs the darkest field
  // under the labels, #D1B180 (measured on the max load); rule #A0783C (sampled
  // inner gold #B79862 darkened for print); ink #2B2116 (10.74:1 vs paper,
  // 7.57:1 vs the darkest field under the values; the art's darkest line
  // #796230 was too light for body text, so the repo's warm near-black is
  // used). Source bottom band is cropped by the scanner; left as drawn.
  'shankha-mandala': {
    motif: 'shankha',
    paper: '#E7D3AB',
    accent: '#5E3F10',
    rule: '#A0783C',
    ink: '#2B2116',
    text: { top: 339, right: 99, bottom: 133, left: 98 },
    slot: { x: 333.5, y: 167, w: 128, h: 128, shape: 'oval' },
    moulding: 28,
    size: 13
  },
  // Annapurna (new chitra frame, R1-R8): Goddess Annapurna seated holding a
  // ladle of grain and a pot of food at the head, a beveled terracotta
  // rectangle portrait frame at the top right (white empty-state opening), a
  // large faint purna-kalasha watermark centred in the lower half, and a
  // thick terracotta wooden-style border with rope texture on warm cream.
  // A large translucent four-point sparkle (~80x64 source px) sat over the
  // bottom-right corner's boxed-diagonal motif, invisible to white-pixel
  // scans (it peaks near 30% opacity). It was removed by pasting the flopped
  // bottom-left corner (byte-matching art beneath) through a star-shaped mask
  // (reference/annapurna-sparkle-mask.png, connected component of pixels
  // differing by d>45, dilated 2px, blurred 1.5px); verified clean at 3x/6x
  // zoom. Uniform scale 1506/896 = 1.6808 on a pure white 1588 x 2246
  // canvas: first drawn pixel (threshold 245) at print x 42 / 1546,
  // y 116 / 2130, i.e. 21 / 20.5 / 58 / 57.5 CSS px from L/R/T/B, all
  // >= 20 CSS px, with 0 art pixels inside the 40-print-px safety band
  // on every side. Lanczos + light unsharp; the result is upscaled, not
  // sharper.
  // Opening = the inside of the drawn frame, up to the terracotta: the
  // bevel carries a baked soft inner-shadow ring (warm grey gradient) between
  // the pure white and the frame art, so the slot covers it (bajrangbali
  // precedent). Measured on the print copy: terracotta resumes at x=993
  // (left), x=1294 (right), y=359 (top) and y=764 (bottom); every edge line
  // is uniformly non-white (0 bad rows/cols scanned). Print x=994..1294,
  // y=360..764 -> CSS x=497, y=180, w=150, h=202. Frame outer hard edge
  // print x 954-1335, y 318-805: moulding left 20 CSS px, right 20.5, top 21
  // (largest, governs), bottom 20.5 -> moulding: 21.
  // Strategy B: the box starts 10px below the figure's lowest painted pixel
  // (y=310 CSS) so the header (invocation, kicker, name) centres under the
  // Annapurna figure; slotSpacer (float right) reserves the rectangular
  // frame beside the head and the clear:both body starts below it. Strategy A
  // (top = frame bottom + 16 = 418.5, set 424) overflowed the absolute
  // maximum load by 126/108/121px in en/hi/mr; B with size 14 still
  // overflowed by up to 22px, so size is 13 — the repo's floor, permitted
  // because npm run fit shows it is needed — with lineHeight 1.24 scoped in
  // chitra.tsx (same pattern as aditya/shankha-mandala). The absolute
  // maximum load and a 68-char name all measure exactly 1123px in en/hi/mr.
  // bottom=149 keeps the box 8 CSS px inside the innermost border edge
  // (982 CSS); left/right=115 do the same for the side borders (inner
  // edges 105.5 / 688.5 CSS); the float reserves the frame (moulding 21,
  // clearance 37): the spacer is 219px wide, 99px tall; 345px of line width
  // remains beside the photo, above the 300px floor).
  // Colours sampled from the art: paper #FDFCF6 (dominant bright field),
  // accent #863F28 (7.42:1 vs paper), rule #A05A32 (5.10:1), ink #2B2116
  // (15.34:1); the kalasha's darkest line under the text zone (grey 198)
  // keeps ink at 9.23:1. Per-glyph measurement against the real background
  // (two-render method, reference/annapurna-contrast.cjs): worst accent
  // 4.78 en / 4.84 hi / 4.71 mr, worst ink 10.10 / 10.05 / 9.91 — all
  // clear of the 4.5 and 7 floors. The whole-text-box worst case is
  // 4.46:1 (accent against the kalasha line at CSS 328,624), but no accent
  // glyph lands on that pixel — the per-glyph floor above is what a reader
  // actually sees.
  annapurna: {
    motif: 'annapurna',
    paper: '#FDFCF6',
    accent: '#863F28',
    rule: '#A05A32',
    ink: '#2B2116',
    text: { top: 320, right: 115, bottom: 149, left: 115 },
    slot: { x: 497, y: 180, w: 150, h: 202, shape: 'rect' },
    moulding: 21,
    size: 13,
    // Centre-aligned name collides with the right-side photo slot
    // (slot x=497, text left=115, clearance 37).
    headerAlign: 'left',
    headerMaxWidth: 497 - 115 - 37
  },
  // Kamadeva (new chitra frame, R1-R8): cream chamfered card on a marble
  // mockup backdrop (cropped away in prep: crop 33,40,798,1157); crossed
  // sugarcane bow and arrows with flower (classic Kamadeva emblem) at the
  // head, a chamfered rose-gold portrait frame top-right with a light-grey
  // empty-state panel, a large faint Sri Yantra watermark in the cream
  // field, and a thin double rose-gold / copper border with corner
  // triangles. Source 864 x 1232 (ratio 0.7013, 0.8% off A4); uniform
  // scale 1.8721 (cropped 798x1157 -> 1494x2166) centred on a pure white
  // 1588 x 2246 canvas: margins 23.5/23.5/20.0/20.0 CSS px (R2). NO
  // generator sparkle exists on the card; corner triangles are ART.
  // Slot = inside of the innermost line (measured on the print copy at
  // 2 image px = 1 CSS px): gray left edge 1111, right 1528, top 161,
  // bottom 905; chamfer legs ~14 CSS px. The grey panel's baked soft
  // inner edge is covered by the slot so no grey hairline survives at
  // 400% (bajrangbali/annapurna precedent). Frame outer reach (strong
  // gold) top ≈ 20 CSS px, bottom ≈ 25 CSS px; the slot is the inside
  // edge, moulding takes the larger = 25.
  // Strategy B: the absolute maximum load overflows strategy A
  // (text.top = 494) by 182px in en, so the text box starts below the
  // emblem and the float (slotSpacer) reserves the frame beside the
  // head. The emblem's lowest painted pixel is ~308 CSS (print y=617);
  // +10 clearance → text.top = 318. The spacer is slot.bottom +
  // moulding + 16 - 318 (452.5+25+16-318 = 175.5 px tall, ≥ 60 rule).
  // The beside-set rule measures slot.x - clearance - text.left >= 300:
  // 548 - 41 - 72 = 435, clear. Left/right = 72 clears the inner double
  // line (CSS 61 / 757.5) by ~11/0.5 px — see Phase 6 overlay; bottom =
  // 1123 - 1091 = 32 clears the inner bottom line (2182/2 = 1091 CSS)
  // by the required 8 CSS px.
  // Colours sampled from the art: paper #FAFCEF, accent #764438
  // (7.62:1 vs paper, darkened from the gold line's 2.24:1 within the
  // same rose family), rule #936355 (4.87:1), ink #2B1E16 (15.57:1).
  // size 13 (the repo's floor, used by the aditya/annapurna/shankha-
  // mandala precedent where manual fit evidence shows it is needed):
  // story below (Phase 5 max-load evidence).
  kamadeva: {
    motif: 'kamadeva',
    paper: '#FAFCEF',
    accent: '#764438',
    rule: '#936355',
    ink: '#2B1E16',
    text: { top: 340, right: 72, bottom: 40, left: 72 },
    slot: {
      x: 550, y: 81, w: 157, h: 218, shape: 'path',
      path: 'M 0 218 L 0 14 L 14 0 L 143 0 L 157 14 L 157 204 L 143 218 L 14 218 L 0 204 Z'
    },
    moulding: 25,
    size: 13
  },
  // Balaji Namam (new chitra frame, R1-R13): soft cream field framed by tall
  // stone temple pillars with gold motifs and a teal outer border; the classic
  // Shankha–Namam–Chakra triad at the head; an ornate gold circular frame
  // with kirti-mukha on a lotus pedestal for the portrait at top right; a
  // large faint Balaji face with crown behind the details. Source 896 x 1200
  // (ratio 0.7467, 5.6% off A4). Generator sparkle (four-point logo, bottom
  // right over the pillar base) painted out by mirroring the bottom-left
  // corner across the sheet's centre line; verified clean at 400%. Uniform scale 1502/896 =
  // 1.6786 on a pure white 1588 x 2246 canvas: the outermost drawn pixel
  // clears 20.5-21 CSS px on the sides and 57.5-58 CSS px top/bottom.
  // Lanczos + light unsharp; upscaled, not sharper.
  // Opening = the inside of the innermost gold rim, measured on the print
  // copy at 4x zoom (2 print px = 1 CSS px): left x=1155, right x=1422,
  // top y=270, bottom y=590 -> CSS x=577, y=135, w=134, h=160. The oval
  // follows the drawn inner edge; the 1-2px margin over the measured cream
  // covers the rim's antialiased edge so no cream hairline survives at 400%.
  // Moulding 69 = largest reach of the ornate frame + lotus pedestal past
  // the opening (below: frame bottom print y=728 = CSS 364, opening bottom
  // 295; above: kirti-mukha reaches CSS 73 = 62; right 53; left 28) — the
  // lotus pedestal makes it much larger than the 14px default.
  // Strategy B: A overflowed the absolute maximum load by 250px at size 14,
  // then by 156px at the 13px floor with normal leading, and still by 27px
  // with the tightest leading tried; B gives the header the whole space beside
  // the frame. text.top = 234, ten px below the Namam triad's lowest painted
  // pixel (CSS y 224), so the header (invocation, kicker, name) centres under
  // the triad; slotSpacer (float right) reserves the ornate frame beside the
  // head and the clear:both body starts below it.
  // The float is 168 x 146 px, and slot.x - clearance - text.left = 365px
  // leaves well over the 300px floor beside the photo. Left/right = 127/134
  // clear the innermost pillar edges (CSS x 119 / 668) by 8 CSS px; the tall
  // pillars force these wide insets. Bottom = 86 keeps the box 8 CSS px above
  // the bottom border's inner edge (CSS y 1045). The box is 533 x 803 CSS px.
  // Colours sampled from the art: paper #FDF8E5 (dominant cream field),
  // accent #6B4A22 (deep gold, 7.51:1 vs paper and 5.12:1 vs the darkest
  // Balaji-watermark pixel under the text, #D4CFBC; darkened from the sampled
  // bright frame gold #B3873E at 3.06:1 within the same hue family), rule
  // #B3873E (sampled frame/Namam gold), ink #2B2116 (14.82:1 vs paper,
  // 10.10:1 vs the darkest watermark pixel). The watermark's darkest line
  // is a faint #D4CFBC, so ink and labels both stay legible over it.
  'balaji-namam': {
    motif: 'balaji',
    paper: '#FDF8E5',
    accent: '#6B4A22',
    rule: '#B3873E',
    ink: '#2B2116',
    text: { top: 234, right: 134, bottom: 86, left: 127 },
    slot: { x: 577, y: 135, w: 134, h: 160, shape: 'oval' },
    moulding: 69,
    size: 13
  },
  // Jagannath Dark (new chitra frame, R1-R13): deep charcoal field (#292E2F)
  // inside a geometric gold Art-Deco border (stepped corners, 8-pointed stars
  // at corners and mid-sides), a gold line-art Jagannath face in a lotus /
  // sunburst medallion at the head, a chamfered (octagonal) gold portrait
  // frame with a dotted bead border at the top right (light empty-state
  // panel), and a large faint chariot wheel in a lotus outline behind the
  // details. Source 864 x 1232 (ratio 0.7013, 0.82% off A4); the generator
  // sparkle (bottom-right, abs ~x 761-842, y 1137-1213) was removed by
  // pasting the flopped bottom-left corner through an ellipse mask, verified
  // clean at 400%. Uniform scale 1508/864 = 1.7454 (Lanczos + light unsharp;
  // upscaled, not sharper) centred on a pure white 1588 x 2246 canvas: the
  // outermost drawn pixel clears exactly 20.0 CSS px L/R and 24.0 CSS px
  // T/B (measured; zero non-white pixels in the outer 40 px band).
  // Slot = the inside of the innermost gold line, measured on the print copy
  // at 4x (2 print px = 1 CSS px): panel bright x 1050-1326, y 289-678; the
  // slot covers the panel's soft gradient up to the gold line's inner face
  // (annapurna precedent) and follows the 45-degree chamfers with a path.
  // Moulding 13 = largest reach of the drawn frame past the opening (top
  // bead bar 13, left/right lines 12.5, bottom 12).
  // Strategy B (strategy A overflowed the absolute maximum load by 64/51/51px
  // at size 14): the box starts 10px below the medallion's lowest painted
  // pixel (CSS y 286), so the header (invocation, kicker, name) centres under
  // the Jagannath face beside the photo; slotSpacer (float right) reserves
  // the chamfered frame beside the head and the clear:both body starts below
  // it (spacer 196.5 x 73; 391.5px beside the photo, above the 300px floor).
  // size 13 (the repo's floor, used with fit evidence): the absolute maximum
  // load and a 68-char name measure exactly 1123px in en/hi/mr at size 13;
  // at size 14 the max load fits but the long name overflows by 56/42/42px.
  // The same evidence covers lineHeight 1.18 (scoped in chitra.tsx, the
  // annapurna/kamadeva/balaji-namam pattern) which closes the last 4px.
  // x ~94 / ~700) by 8.8 px and the full-height gold lines (CSS x ~75 /
  // ~716) by ~28 px; bottom edge (CSS y 976) sits 8 px above the staircase
  // vertical's lower end and 24.5 px above the bottom inner line (CSS
  // y 1000.5). Colours sampled from the art: paper #292E2F, accent #E4CF98
  // (8.96:1 vs paper), rule #C2A25A (5.64:1), ink #F5F1E8 (12.21:1); over
  // the darkest watermark line (#3E4041) accent measures 6.79:1, ink 9.25:1.
  'jagannath-dark': {
    motif: 'jagannath',
    paper: '#292E2F',
    accent: '#E4CF98',
    rule: '#C2A25A',
    ink: '#F5F1E8',
    text: { top: 296, right: 103, bottom: 147, left: 103 },
    slot: {
      x: 523.5, y: 143, w: 141, h: 197, shape: 'path',
      path: 'M 20.5 0 L 121.5 0 L 141 20 L 141 176 L 120.5 197 L 21 197 L 0 176 L 0 20 Z'
    },
    moulding: 13,
    size: 13,
    // Centre-aligned name collides with the right-side photo slot
    // (slot x=523.5, text left=103, clearance 29).
    headerAlign: 'left',
    headerMaxWidth: 523.5 - 103 - 29
  },
  // Durga Yantra (new chitra frame): cream field framed by dark charcoal
  // geometric panels with stepped gold Art-Deco border and gold lotus/star
  // motifs; Goddess Durga's face in gold line at the head (third eye, crown,
  // tilak); chamfered gold portrait frame top-right over the dark panel;
  // large faint lotus-yantra with central hexagram behind the details.
  // Source 864 x 1232 (ratio 0.7013, within 1% of A4). Generator sparkle
  // (grey four-point logo, bottom-right ~x 784-828, y 1164-1194 source)
  // removed by feathered mirror of the bottom-left corner; verified clean
  // at 400%. Uniform scale 1508/864 on a pure white 1588 x 2246 canvas
  // (20 CSS px sides, 24 CSS px top/bottom). Lanczos + light unsharp;
  // upscaled, not sharper.
  // Slot = inside of the innermost gold line of the chamfered opening,
  // measured on the print copy at 4x zoom (2 print px = 1 CSS px):
  // opening CSS x 546-704, y 98-312. 12px chamfers follow the 45-degree
  // corners. Moulding 10 = largest reach of the drawn frame past the opening
  // (top edge, measured at CSS y=100).
  // The lower border steps inward to x≈170 and x≈625; keep the text columns
  // inside those edges rather than over the dark artwork.
  // Colours sampled from the art: paper #F5F3E7 (sampled rgb 245,243,231),
  // accent #B0873E sampled from gold line (2.88:1 vs paper, below 4.5 floor),
  // darkened to #9A5A20 (4.74:1 vs paper, same hue family), rule #C2A25A,
  // ink #2B2116 (15.7:1 vs paper).
  'durga-yantra': {
    motif: 'durga',
    paper: '#F5F3E7',
    accent: '#9A5A20',
    rule: '#C2A25A',
    ink: '#2B2116',
    text: { top: 338, right: 169, bottom: 92, left: 170 },
    slot: {
      x: 546, y: 98, w: 158, h: 214, shape: 'path',
      path: 'M 12 0 L 146 0 L 158 12 L 158 202 L 146 214 L 12 214 L 0 202 L 0 12 Z'
    },
    moulding: 10,
    size: 13
  },
  // Parvati (new chitra frame): cream field with gold floral lotus-vine border,
  // maroon inner rule, Parvati with crescent moon and lotus at the head, oval
  // gold frame topped with lotus and crescent top-right, faint Sri Yantra in a
  // multi-layered lotus watermark. Source 896 x 1200 (ratio 0.7467, 5.6% off
  // A4); uniform scale 1506/896 on pure white 1588 x 2246 canvas (20.5 CSS px
  // sides, 57 CSS px top/bottom). Generator sparkle removed by feathered mirror
  // of bottom-left corner; verified clean at 400%.
  // Slot = inside of the innermost gold rim of the oval opening, measured on the
  // print copy at 4x zoom (2 print px = 1 CSS px). Source opening x 620-800,
  // y 110-310 -> CSS x≈542, y≈151, w≈151, h≈167. The lotus-and-crescent finial
  // sits above the opening; moulding 28 = largest downward reach of the frame
  // past the opening (≈30 source px ≈ 25 CSS px) plus buffer for the finial,
  // matching lakshmi-padma (28) and gokul (26).
  // Strategy A: text.top = slot bottom (318) + clearance (moulding 28 + 16 = 44)
  // = 362, so the header (invocation, kicker, name) clears the oval frame and
  // centres under the Parvati figure (lowest painted pixel CSS y≈300). No float
  // spacer needed since slot.bottom + clearance <= text.top.
  // Text box clears innermost maroon rule + 8px: maroon rule inner edges at
  // CSS x≈42 (left) and CSS x≈752 (right), so text.left/right=70 give ~28px
  // clearance; bottom=92 keeps 8px above the bottom border's inner edge.
  // Colours sampled from the art: paper #F6F0E2 (cream field), accent #7A5634
  // (deep gold, 5.52:1 vs paper), rule #C6A56F (gold, 4.94:1 vs paper), ink
  // #221300 (deep warm brown, 15.2:1 vs paper).
  parvati: {
    motif: 'parvati',
    paper: '#F6F0E2',
    accent: '#7A5634',
    rule: '#C6A56F',
    ink: '#221300',
    text: { top: 430, right: 108, bottom: 92, left: 108 },
    slot: { x: 542, y: 216, w: 129, h: 170, shape: 'oval' },
    moulding: 28,
    size: 14
  },
  // Lakshmi Padma Cream (new chitra frame, R1-R13): soft cream field inside a
  // thin sage-and-gold double border with stepped corners and lotus motifs;
  // a gold-line Lakshmi seated on a full lotus at the head; a cusped multi-
  // foil gold arch at the top right (pure-white empty-state opening); a large
  // faint geometric lotus watermark. Source 864 x 1232 (ratio 0.7013, 0.82%
  // off A4); NO generator sparkle on this source (mirror mean-diff 3.8
  // levels; bottom-right corner clean at 4x), so the corner lotuses are ART,
  // left untouched. Uniform scale 1508/864 = 1.7454 (Lanczos + light unsharp;
  // upscaled, not sharper) centred on a pure white 1588 x 2246 canvas:
  // outermost drawn pixel clears ~44 CSS px sides, ~26 (top) / ~25 (bottom).
  // Slot = inside of the innermost gold rim, measured on the print copy at
  // 4x (2 print px = 1 CSS px): rim inner face print x 1078-1376, y 248-678
  // -> CSS x 539, y 124, w 150, h 216; the cusped top (apex print 1224,248)
  // is traced point-by-point below so the path sits on the drawn inner edge
  // and covers the soft shadow (annapurna precedent). Moulding 13 = largest
  // frame reach past the opening (left/top/right/bottom 11.5/9/12.5/11,
  // measured at print y=500 / x=1224 / x=1245).
  // Strategy A: text.top = slot bottom (340) + clearance (13 + 16 = 29) = 369,
  // set 370, so the header (invocation, kicker, name) centres under the
  // Lakshmi figure (lowest painted pixel print y=639 = CSS 319.5) and the
  // frame needs no float spacer (340+29=369 <= 370, spacer null).
  // Text box clears innermost border line + 8px: inner sage edges at print
  // x=136 / 1452 and y=2092, top y~155 (CSS 68 / 726 / 1046 / 77.5), so
  // left/right 78/78 give 10px clearance. Bottom 122 (not 86) because the
  // corners are chamfered from print y~2000: at the box bottom the inner
  // diagonal sits at CSS x 104.5 / 690, so 86 would cross the gold diagonal.
  // Size 13 (the repo floor; fit evidence: size 14 overflows the absolute
  // maximum load by 134/110/110px in en/hi/mr) with dense scoped settings in
  // chitra.tsx (lineHeight 1.15, columnGap 16, section margin 2, h2 14px,
  // name 26px, header margin 6 — the shankha-mandala pattern); the maximum
  // load and the 60+ character name measure exactly 1123px in en/hi/mr.
  // Colours sampled from the art: paper #F6F5F0 (field average 246,245,240;
  // the arch gold 194,163,99 reads 2.21:1 vs paper, so accent is deepened to
  // #7A5A1E, 5.81:1, within the same gold hue; the border sage 140,146,132
  // reads 2.93:1 and cannot carry text), rule #C2A25A (sampled arch gold),
  // ink #2B2116 (14.44:1 vs paper).
  'lakshmi-padma-cream': {
    motif: 'lakshmi',
    paper: '#F6F5F0',
    accent: '#7A5A1E',
    rule: '#C2A25A',
    ink: '#2B2116',
    text: { top: 370, right: 78, bottom: 122, left: 78 },
    slot: { x: 539, y: 124, w: 150, h: 216, shape: 'path',
      path: 'M 0.5 215 L 0 116 L 3 65 L 6 63 L 9 61 L 12 59 L 15 39 L 18 35 L 21 33.5 L 24 32.5 L 27 32 L 30 32 L 33 30.5 L 36 19.5 L 39 15.5 L 42 14 L 45 13 L 48 11.5 L 51 10.5 L 54 10 L 57 9 L 60 6.5 L 63 6 L 66 4 L 69 2 L 72 0.5 L 75 0 L 78 1 L 81 3 L 84 5.5 L 87 6.5 L 90 7.5 L 93 9 L 96 10 L 99 10.5 L 102 11.5 L 105 13.5 L 108 14 L 111 16.5 L 114 21 L 117 31.5 L 120 32.5 L 123 32 L 126 32.5 L 129 33.5 L 132 35 L 135 39 L 138 60 L 141 61.5 L 144 62.5 L 147 67 L 148.5 215 Z' },
    moulding: 13,
    size: 13
  },
  // Jagannath Soft (new chitra frame, R1-R13): soft warm cream field
  // (#F6F5F0, 246,245,240) inside a triple chamfered border (outer gold,
  // thin gold, inner navy #140F2A-ish) with gold medallion stars outside
  // each corner; gold line-art Jagannath face (chakra + conch hands) and a
  // divider rule at the head; chamfered octagonal gold portrait frame
  // top-right (pure-white empty state); large faint Jagannath face
  // watermark centred. Source 864 x 1232 (ratio 0.7013, 0.82% off A4).
  // Generator sparkle (small translucent star over the BR diagonal, ~src
  // x 795-825, y 1120-1192; box 770,1100,80,92 feathered mirror of the BL
  // corner in prepare-frames.ts) verified clean at 400%. Uniform scale 1506/864
  // = 1.743 (Lanczos + light unsharp; upscaled, not sharper) centred on a
  // pure white 1588 x 2246 canvas: cream field edge at 20.5 CSS px L/R
  // and 24.5 CSS px T/B (outer 40 print px band is pure white, verified);
  // the corner medallions land ~40 CSS px in (print gold/dark outermost
  // 81..1508, 93..2153 -> 40.5/39.5/46.5/46 CSS px).
  // Slot = inside of the innermost gold line, measured on the print copy
  // at 4x (2 print px = 1 CSS px): white core print x 1096-1380,
  // y 228-638 -> CSS x 548, y 114, w 142, h 205; chamfer legs ~16x15
  // CSS px (diagonal from print (1096,260) to (1128,230)). Moulding 19 =
  // largest frame reach past the opening (top 18.5, left 17, right 16.5,
  // bottom 12.5, measured at print x=1200/y=400).
  // Strategy A: text.top = slot bottom (319) + clearance (19+16) = 354,
  // so the header (invocation, kicker, name) centres under the Jagannath
  // face (emblem lowest print y=590 = CSS 295, divider; box clears it by
  // 59px) and the frame needs no float spacer (spacer null). Strategy B
  // was rejected: its spacer would be 354-(divider+10)=<60px, failing the
  // >=60 rule, and it would sit on the divider.
  // Text box clears innermost navy line + 8px (left inner face CSS 61.5
  // -> left 70; right inner face CSS 733.5 -> right 69; bottom straight
  // CSS 1057.5 -> bottom 124 because the navy diagonal at the box sides
  // (x CSS 70/725) rises to CSS 1011.5/1010.5 and needs 8px perpendicular
  // (~11.3px vertical) clearance; top 354 is inside the field). Box
  // 655 x 645 CSS px.
  // Colours sampled from the art: paper #F6F5F0; accent #7A5A1E (deep
  // gold, same hue as the sampled border/emblem gold #BC9859 at 2.47:1,
  // darkened to 5.81:1 vs paper and 4.20:1 vs the darkest watermark
  // line #D6D2C7; ink #2B2116 at 14.44:1 vs paper and 10.44:1 vs that
  // watermark line); rule #C2A25A (sampled light gold).
  // Size 13 (the repo's floor): strategy A at size 14 overflows the
  // absolute maximum load by 151/114/114px in en/hi/mr, so size 13 with
  // dense scoped settings in chitra.tsx (lineHeight 1.15, name 26px,
  // header margin 6, section margin 3, columnGap 20 — the
  // annapurna/lakshmi-padma-cream pattern). The maximum load and a
  // 66-char name then measure exactly 1123px in en/hi/mr.
  'jagannath-soft': {
    motif: 'jagannath',
    paper: '#F6F5F0',
    accent: '#7A5A1E',
    rule: '#C2A25A',
    ink: '#2B2116',
    text: { top: 354, right: 69, bottom: 124, left: 70 },
    slot: {
      x: 548, y: 114, w: 142, h: 205, shape: 'path',
      path: 'M 16 0 L 126 0 L 142 15 L 142 190 L 126 205 L 16 205 L 0 190 L 0 15 Z'
    },
    moulding: 19,
    size: 13
  },
  // Saraswati Vidya (new chitra frame): cream field with gold veena-instrument
  // side borders and top/bottom scroll flourishes, veena + books + lotus emblem
  // at the head, swan-topped ornate oval portrait frame top-right, large faint
  // seated Saraswati watermark. Source 896 x 1200 (ratio 0.7467, 5.6% off A4).
  // Generator sparkle (four-point logo, bottom-right over the corner veena)
  // removed by feathered mirror of the bottom-left corner; verified clean at
  // 400%. Veena borders, emblem, swan frame and watermark untouched. Uniform
  // scale 1506/896 on a pure white 1588 x 2246 canvas (20.5 CSS px sides,
  // 57 CSS px top/bottom). Lanczos + light unsharp; upscaled, not sharper.
  // Measured on the print copy at 4x zoom (2 print px = 1 CSS px):
  //   - oval opening = inside of innermost gold rim: print x 1156-1367,
  //     y 358-644 -> CSS x 578, y 179, w 106, h 143.
  //   - frame bottom reaches print y 699 (CSS 349.5), i.e. 27.5 CSS px below
  //     the slot bottom (322); moulding 28 covers it and keeps strategy A's
  //     spacer null (322 + 28 + 16 = 366 = text.top).
  //   - left veena border right edge ~CSS 80; right border left edge ~CSS 713
  //     (measured over the clean text band y738-1980 print); bottom border top
  //     edge ~CSS 1001.
  //   - text.top = frame bottom 349.5 + 16 = 366 (strategy A: header centred
  //     under the top emblem zone, below the oval frame). No float spacer.
  //   - text.left/right = 90 clear side borders by ~10px (R6 needs >= 8px);
  //     text.bottom = 132 clears the bottom border/corner flourish by ~10px.
  // Colours sampled from the art: paper #FAF1DB; accent #8A5A22 (4.80:1 vs
  // paper, darkened within the gold hue from the sampled light gold); rule
  // #8A5A22; ink #2B2116 (14.0:1 vs paper).
  // Strategy A verified by npm run fit (size 14) for en/hi/mr at the maximum
  // load; no plate, no containHeader, headerAlign default centre.
  'saraswati-vidya': {
    motif: 'saraswati',
    paper: '#FAF1DB',
    accent: '#8A5A22',
    rule: '#8A5A22',
    ink: '#2B2116',
    text: { top: 366, right: 90, bottom: 132, left: 90 },
    slot: { x: 578, y: 179, w: 106, h: 143, shape: 'oval' },
    moulding: 28,
    size: 14
  },
  // Shiva Ghanta (new chitra frame, devotional, motif mahadev — reused as-is
  // per DEV_THEMES: ॥ हर हर महादेव ॥, eczar/hind, no new font files). Soft
  // parchment field inside a gold bells-and-crescents border on all four
  // sides with a thin inner rule separating the band from the field, an
  // arched gold frame (semicircular dome on straight sides, mitered lower
  // bar) for the portrait top-centre, crowned with the crescent moon and
  // Shiva's third eye, two bell chains flanking the arch (three bells per
  // chain), and a large faint sunburst watermark behind the details. Generator
  // sparkle removed and the bottom-left border corner rebuilt (mirror of the
  // intact bottom-right corner); sacred art untouched. Art scaled 1506/896 on
  // pure white: ~20.5 CSS px sides, ~57 CSS px top/bottom margins.
  // Measured on the print copy (2 print px = 1 CSS px):
  //   - dome inner edge traced from print y 334 (apex CSS y 167 = local y 0,
  //     crescent crown sits above it) widening to the full 354 print px at
  //     print y ~492 (local y ~81.5); opening straight sides print x 616/972
  //     (CSS 308/486, w 178) down to the bar's top edge at print y ~790
  //     (CSS 395). Path = measured polyline through the traced inner edge —
  //     an ellipse fit deviates ~3.9 CSS px at mid-curve, outside the 1.5px
  //     overlay tolerance; the polyline interpolates between traced points
  //     with <0.1 CSS px sagitta.
  //   - frame band: side reach outside the opening print 580/1008 (CSS
  //     290/504, 18px); bottom bar spans print ~790-829 (CSS 395-414.5,
  //     reach 19.5 below the opening). moulding 24 = bottom bar reach 19.5 +
  //     buffer; reach measured toward the text only — the crescent/third-eye
  //     crown reaches ABOVE the opening and is not counted (aditya
  //     precedent). Bar corners are chamfered.
  //   - inner rules: left continuous at print x 158-163 (inner face CSS ~82),
  //     right at print x 1424-1430 (inner face CSS ~712), bottom continuous
  //     at print y ~1998-2006 (inner face CSS ~999). text.left/right = 90
  //     give 8/10px clearance (R6 >= 8px); text.bottom = 132 keeps ~9px above
  //     the bottom rule. The text zone holds no art below the bar (verified:
  //     only 1-2px-wide sunburst rays at lum ~218-243, no bells — the lowest
  //     bell bottoms are at print y ~746, CSS ~373).
  //   - text.top = slot bottom 395 + clearance 40 (moulding 24 + 16) = 435
  //     (strategy A: header centres below the frame bar; spacer null since
  //     395 + 40 <= 435). Header clears the bar by ~20 CSS px.
  // Colours sampled from the art: paper #FAEFDA (field average; clean spots
  // #FDF2DC); accent #6B1F1F (deep maroon, 10.01:1 vs paper — the mahadev
  // accent family, neelkanth); rule #8A6A35 (deep antique gold, 4.39:1 vs
  // paper; darkened within the gold hue from the sampled #C1AB72 border
  // rule); ink #221300 (deep warm brown, 15.87:1 vs paper).
  // Strategy A verified by npm run fit (size 14) for en/hi/mr at the maximum
  // load; no plate, no containHeader, headerAlign default centre.
  'shiva-ghanta': {
    motif: 'mahadev',
    paper: '#FAEFDA',
    accent: '#6B1F1F',
    rule: '#8A6A35',
    ink: '#221300',
    text: { top: 435, right: 90, bottom: 132, left: 90 },
    slot: {
      x: 308, y: 167, w: 178, h: 228, shape: 'path',
      path: 'M 0 228 L 0 81.5 L 0.5 81 L 1 77 L 1.5 73 L 2.5 69 L 3.5 65 L 5 61 L 6 57 L 7.5 53 L 9 49 L 11.5 45 L 14 41 L 17 37 L 20 33 L 23.5 29 L 27.5 25 L 31 21 L 36.5 17 L 43 13 L 50.5 9 L 59 5 L 75 1 L 89 0 L 103 1 L 118 5 L 128 9 L 135.5 13 L 141.5 17 L 146.5 21 L 151 25 L 155 29 L 158 33 L 161.5 37 L 164 41 L 166.5 45 L 169 49 L 170.5 53 L 172 57 L 173.5 61 L 175 65 L 175.5 69 L 176.5 73 L 177.5 77 L 177.5 81 L 178 81.5 L 178 228 Z'
    },
    moulding: 24,
    size: 14
  },
  // Garuda (new chitra frame, R1-R13): soft warm cream field inside an
  // elegant continuous gold floral vine-and-lotus border (plus the filled
  // band behind the top vine with a thin inner gold rule, all ART), a
  // near-perfect circular gold photo frame with a beaded / petal rim centred
  // near the top, crowned by a small seated golden goddess (Lakshmi) on a
  // lotus with hanging temple bells on chains either side, and a large
  // faint forward-facing Garuda (eagle head, wings raised) inside a
  // multi-layered lotus mandala centred behind the details. Source
  // image_98002921.jpg (896 x 1200, ratio 0.7467, 5.6% off A4); generator
  // sparkle (translucent four-point logo over the bottom-right corner
  // scroll) removed by a feathered mirror of the bottom-left corner through
  // a star-shaped mask; sacred art (goddess, bells, frame, watermark,
  // border) untouched; verified clean at 400%. Uniform scale
  // 1504/896 = 1.6786 on a pure white 1588 x 2246 canvas: 41 print px
  // (20.5 CSS px) sides, 114 print px (57 CSS px) top/bottom (the largest
  // scale whose 2 px Lanczos bleed clears 40 print px on every side).
  // Lanczos + light unsharp; upscaled, not sharper.
  // Slot = inside of the innermost gold rim, measured on the print copy at
  // 12-16x zoom (2 print px = 1 CSS px): the opening is the gradient disc
  // bounded by line2 (the inner dark+bright gold stroke): top inner face
  // print y=366 (bright line 363-365 stays visible), bottom y=668 (gradient
  // covered to 667), left x=645, right x=947. Print 645-947 x 366-668 ->
  // CSS x=322.5, y=183, w=h=151 (oval, equal w/h; a 0.3% circle within
  // measurement tolerance); the round covers the rim's antialias so no
  // cream hairline survives at 400%.
  // Moulding 32 = largest reach of the frame group toward the text (opening
  // bottom print 668 -> faint lotus-petal tips print 732, i.e. 32 CSS px);
  // the strong ring bottom answers only 29 CSS px. slotSpacer returns null
  // (slot bottom 334 + moulding 32 + 16 = 382 = text.top).
  // Strategy A: text starts below the faint petal tips (print 732 = CSS 366)
  // + 16 CSS px clearance (top=382), so the header (invocation, kicker,
  // name) centres under the circular frame, which is itself centred on the
  // sheet. Left/right = 100 clear the inner face of the border rule
  // (print 183 / 1407; CSS 91.5 / 703.5) by ~8.5 CSS px and the vine tips
  // (print 165 / 1423) by ~17 CSS px. bottom = 135 keeps the box 17 print
  // px (8.5 CSS px) above the bottom border rule's inner edge (print 1993).
  // Size 14 unless npm run fit shows otherwise on the maximum load.
  // Colours sampled from the art: paper #FDFAF1 (dominant field); accent
  // #7A5A1E (deep antique gold, 6.08:1 vs paper — darkened within the
  // frame's hue family from the sampled bright frame gold #CBAA5B at
  // 2.13:1, which misses the 4.5:1 floor); rule #C2A25A (sampled border
  // gold); ink #2B2116 (warm near-black, 15.11:1 vs paper; sampled
  // border's darkest line average).
  // Size 13 — the repo floor, used with fit evidence: the absolute maximum
  // load (all optional fields, four siblings, three education rows, a
  // ~150-character expectations paragraph) measures 1355/1281/1281px at
  // size 14, and still 1139/1123/1123 at size 13 with a 1.15 leading; with
  // the chitra.tsx density kit scoped to this slug (lineHeight 1.12, name
  // 24px/lh 1.0, kicker marginTop 0, subtitle 13px, header marginBottom 4,
  // section margin 2, columnGap 16) the maximum load measures exactly
  // 1123px (scrollHeight) in en/hi/mr. Sample fits 1123 in all three at
  // size 13 too. Strategy A verified; strategy B was rejected (a centred
  // circle leaves only ~174px beside it, under the 300px beside-set floor).
  garuda: {
    motif: 'narayan',
    paper: '#FDFAF1',
    accent: '#7A5A1E',
    rule: '#C2A25A',
    ink: '#2B2116',
    text: { top: 382, right: 100, bottom: 135, left: 100 },
    slot: { x: 322.5, y: 183, w: 151, h: 151, shape: 'oval' },
    moulding: 32,
    size: 13
  },
  // Saraswati Quill (new chitra frame, devotional): soft warm cream field with scalloped
  // edges, teal peacock-feather corner border, thin gold double line, an ink pot (kalamdan)
  // with quill and lotus at the head, a multi-foil cusped gold arched portrait frame
  // top-right over a cream opening, and a large faint geometric lotus watermark centred.
  // Source 896 x 1200 (ratio 0.7467, 5.6% off A4). Generator sparkle (four-point logo,
  // bottom-right over the peacock corner) removed by feathered mirror of the bottom-left
  // corner; verified clean at 400%. Ink-pot emblem, lotus watermark, multi-foil frame and
  // peacock-feather corners untouched. Uniform scale 1506/896 on a pure white 1588 x 2246
  // canvas (20.5 CSS px sides, 57 CSS px top/bottom); upscaled, not sharper.
  // Measured on the print copy at 4x zoom (2 print px = 1 CSS px):
  //   - slot = inside of innermost gold rim of the cusped arch: print x 1122-1379,
  //     y 282-703 -> CSS x 561, y 141, w 128, h 211. Path traces the measured inner edge
  //     (pointed top and bottom cusps, scalloped sides).
  //   - frame bottom (inner rim) below opening at CSS y ~362 -> moulding 10 (reach past
  //     opening bottom apex CSS y ~351).
  //   - Strategy B (strategy A fails on the maximum load: the body ends at CSS y ~985,
  //     overlapping the scalloped corner ornaments, which bulge to x ~59-110 at y ~930+):
  //     text.top = 290, 10-15px below the emblem's lowest ink (the lotus petals reach
  //     print y ~558 = CSS 279, lower than the quill-and-pot gold-only estimate). SlotSpacer
  //     (float right, 192 x 88) reserves the arch beside the header; the clear:both body
  //     starts below the arch (y=378) and ends at y ~871 (mr/hi) - ~885 (en) on the maximum
  //     load, comfortably above the corner ornaments.
  //   - text.left/right = 67 clear the vertical fine gold lines (inner faces CSS x ~59 /
  //     ~735) by 8px (R6). text.bottom = 95 keeps 9.5px above the bottom gold line
  //     (CSS y ~1037.5).
  // Colours sampled from the art: paper #F9EEDD (field average), accent #7A5A1E (deep
  // gold, 5.53:1 vs paper >= 4.5; darkened within the gold hue from the sampled light
  // frame gold which reads ~2:1), rule #B8964A (sampled frame gold), ink #2B2116
  // (13.74:1 vs paper >= 7). Size 13 (the repo floor, used with fit evidence): the
  // maximum load and a 60+ character name fit 1123px exactly in en/hi/mr with the dense
  // settings scoped in chitra.tsx (lineHeight 1.1, h2 14px/lh 1.15, section margin 2,
  // columnGap 16, header margin 4, name 26px/lh 1.1, kicker marginTop 0, subtitle 13px/0,
  // body section margin 2) — strategy A overflowed at size 14 (188/95/95px) and at size 13
  // (111/56/56px). Strategy B verified by render + scrollHeight == 1123.
  'saraswati-quill': {
    motif: 'saraswati',
    paper: '#F9EEDD',
    accent: '#7A5A1E',
    rule: '#B8964A',
    ink: '#2B2116',
    text: { top: 290, right: 67, bottom: 95, left: 67 },
    slot: {
      x: 561, y: 141, w: 128, h: 211, shape: 'path',
      path: 'M 64 210 L 66 208 L 71 205 L 78 202 L 83 199 L 98 189 L 113 179 L 116 169 L 128 159 L 128 59 L 126 49 L 119 45 L 114 32 L 109 28 L 104 27 L 99 23 L 94 16 L 89 14 L 84 12 L 79 9 L 74 6 L 69 3 L 64 -1 L 59 4 L 54 7 L 49 10 L 44 12 L 39 14 L 34 17 L 29 25 L 24 27 L 19 29 L 14 34 L 9 45 L 2 49 L 0 59 L 0 149 L 1 159 L 13 169 L 16 179 L 30 189 L 46 199 L 50 201 L 54 203 L 58 205 L 60 207 L 64 210 Z'
    },
    moulding: 10,
    size: 13
  },
  // Circular opening measured on the 1588×2246 print copy: x 653–937,
  // y 429–713 (2 print px per CSS px). Lowest lotus petal at ~389 CSS px;
  // inner border at x ~103/690 and y ~980. Keep 14px clear of its artwork.
  'diya-circular': {
    motif: 'om',
    paper: '#F3E5C6',
    accent: '#664314',
    rule: '#A7854E',
    ink: '#2B2116',
    text: { top: 405, right: 118, bottom: 157, left: 118 },
    slot: { x: 326.5, y: 214.5, w: 142, h: 142, shape: 'oval' },
    moulding: 32,
    size: 13
  },
  // Print copy (2 print px per CSS px): the opening is x 1180–1460,
  // y 144–516; the bottom lotus ends near y 538. The vine's furthest
  // coloured leaves reach x 349 (CSS 175), leaving 20px to the text.
  'saraswati-pustak': {
    motif: 'saraswati',
    paper: '#F8FAF5',
    accent: '#795447',
    rule: '#A98270',
    ink: '#252923',
    text: { top: 290, right: 65, bottom: 46, left: 195 },
    slot: { x: 590, y: 72, w: 140, h: 186, shape: 'rect' },
    moulding: 12,
    size: 13
  },
  // Saraswati Hamsa (new chitra frame, R1-R13): soft warm cream field inside
  // an elegant continuous gold floral scroll border on all four sides, a
  // circular gold lotus-petal photo frame centred near the top crowned by a
  // small Om symbol and quill at the apex, and a large faint multi-layered
  // lotus mandala with a swan (hamsa) in the centre behind the details.
  // Source 864 x 1232 (ratio 0.7013, 0.82% off A4). Generator sparkle
  // (four-point logo bottom-right over the border, source ~x 788-836,
  // y 1156-1206) removed by a feathered mirror of the bottom-left
  // corner; verified clean at pixel level. All four borders run to the
  // source edge, so the margin is pure white. Uniform scale 1508/864 =
  // 1.7454 (Lanczos + light unsharp; upscaled, not sharper) on a pure white
  // 1588 x 2246 canvas: 20.0 CSS px sides, ~23.7 CSS px top/bottom.
  // Opening = inside of the innermost gold rim, measured on the print copy
  // at 4x zoom (2 print px = 1 CSS px): white interior print x 649-937,
  // y 348-612 -> CSS x 324.5, y 174, w 144, h 132 (slightly wider than
  // tall). Slot is equal-side oval covering the interior and the rim's
  // antialiased inner face: CSS x 324.5, y 168, w/h 144, centred on the
  // sheet (x centre 396.5 ~ 397). Overlay check: circle edge sits on the
  // inner rim line top and bottom.
  // Strategy A: the frame's lowest painted pixel (bottom petal tips) is
  // print y 684 = CSS 342; text.top = 358 = frame bottom + 16 CSS px
  // clearance AND slot.y+h+clearance (168+144+(30+16)=358 == 358), so
  // slotSpacer returns null and the header centres under the frame. The
  // invocation sits below the lowest frame point as drawn. Strategy B
  // (box starts above the frame with a float beside it) was rejected: the
  // centred circle leaves only ~174 CSS px beside it, under the 300 px
  // beside-set floor, and gains only ~34 CSS px of height.
  // Strategy C (size 13) was needed after all: at size 14 the absolute
  // maximum load (all optional fields, four siblings, three education
  // rows, ~150-character expectations, 62+ character name) measures
  // 1360/1286/1286 px in en/hi/mr — over the 1123 px A4 height. With the
  // chitra.tsx density kit scoped to this slug (lineHeight 1.1, name 24px
  // / lh 1.1, kicker marginTop 0, subtitle 13px/0, header marginBottom 4,
  // section margin 2, columnGap 16, h2 14px/lh 1.15) the maximum load
  // still measured 1138 px in en only (hi/mr at 1123), so text.top was
  // lowered to 358 (exactly 16 px) and lineHeight to 1.1 — the maximum
  // load and a 64+ character name then measure exactly 1123 px in
  // en/hi/mr. Repo spec permits 13 px where fit shows it is needed.
  // Inset left/right = 100 clears the side borders' inner face (deepest
  // inner tips within the text span: print x 179 / 1409 = CSS 89.5 / 704.5)
  // by ~10 CSS px; the corner bulge (CSS 129.5 / 664) only occurs above
  // print y 200 / below y 2060, outside the text box. bottom = 105 keeps
  // the box ~10 CSS px above the bottom border's inner edge (CSS y 1028.5).
  // Moulding 30 = largest frame reach toward the text (petal tips bottom
  // print y 685 = CSS 342.5 minus slot bottom print y 624 = CSS 312,
  // ~30.5 px); the Om+quill reaches ABOVE the opening (CSS ~64) and does
  // not face the text.
  // Colours sampled from the art: paper #FDFCF7 (median blank field);
  // accent #7A5A1E (6.18:1 vs paper, darkened within the gold hue from the
  // pale rim gold to clear 4.5:1); rule #C2A25A (sampled border gold,
  // decorative); ink #2B2116 (15.35:1 vs paper, 12.13:1 vs the darkest
  // swan-mandala stroke under the text, L~226; accent 4.88:1 there).
  'saraswati-hamsa': {
    motif: 'saraswati',
    paper: '#FDFCF7',
    accent: '#7A5A1E',
    rule: '#C2A25A',
    ink: '#2B2116',
    text: { top: 358, right: 100, bottom: 105, left: 100 },
    slot: { x: 324.5, y: 168, w: 144, h: 144, shape: 'oval' },
    moulding: 30,
    size: 13
  },
  // Durga Simha (new chitra frame, R1-R13): soft warm cream field inside a rich
  // maroon temple-style border (continuous gold rope/bead band), a golden
  // Trishul with two full lotuses at the head, an ornate multi-foil cusped
  // gold arch for the portrait top-right (carved pillars and base), short gold
  // pillars in the bottom corners, and a faint Goddess Durga seated on her lion
  // (her vahana) in the lower right. Source 864 x 1232 (ratio 0.7013, 0.82%
  // off A4). The generator sparkle (a translucent four-point logo over the
  // bottom-right pillar base and the border, source ~x 766-844, y 1131-1219)
  // was painted out by a feathered mirror of the bottom-left corner; verified
  // clean at 400%. Uniform scale 1508/864 = 1.7454 (Lanczos + light unsharp;
  // upscaled, not sharper) on a pure white 1588 x 2246 canvas: 20.0 CSS px
  // sides, 24.0 CSS px top/bottom.
  // Slot = inside of the innermost gold rim, measured on the print copy at 4x
  // zoom (2 print px = 1 CSS px): rim inner face print x 1100-1357, y 258-630
  // -> CSS x 550, y 129, w 129, h 186. The multi-foil apex is traced
  // point-by-point along the inner edge (flame-cusp at the centre). Moulding
  // 37 = largest frame reach past the opening (the carved lotus base: slot
  // bottom CSS y 315 -> base bottom CSS y 352); the pillars and base make it
  // much larger than the 14px default.
  // Strategy A: text.top = 368 = slot bottom (315) + clearance (moulding 37 +
  // 16 = 53), so the header (invocation, kicker, name) sits below the
  // Trishul-lotus group (its lowest painted pixel is CSS y ~322) and no float
  // spacer is needed. Left/right = 112 clear the bottom pillars
  // (BL right edge CSS ~101, BR left edge CSS ~692) by ~11 CSS px and clear
  // the border's inner gold line (CSS x 74 / 720.5) by ~38 px. bottom = 90
  // keeps the box 9 CSS px above the border's inner gold line (CSS y 1042).
  // Colours sampled from the art: paper #FDF6E0 (field average 253,246,224);
  // accent #74152A (border maroon, 10.32:1 vs paper — the sampled frame gold
  // reads ~3.0:1 and cannot carry text), rule #8A6A35 (sampled frame gold,
  // decorative, 4.63:1 vs paper), ink #2B2116 (14.59:1 vs paper).
  'durga-simha': {
    motif: 'durga',
    paper: '#FDF6E0',
    accent: '#74152A',
    rule: '#8A6A35',
    ink: '#2B2116',
    text: { top: 368, right: 112, bottom: 90, left: 112 },
    slot: {
      x: 549.3, y: 129.2, w: 129.2, h: 185.8, shape: 'path',
      path: 'M 0 185.8 L 0 71.6 L 4.4 65.5 L 3.5 44.5 L 7.9 39.3 L 12.2 37.5 L 12.2 29.7 L 14.0 26.2 L 18.3 21.8 L 28.8 19.2 L 30.5 17.5 L 30.5 14.8 L 32.3 12.2 L 35.8 9.6 L 56.7 4.4 L 63.7 0.0 L 76.8 6.1 L 90.8 8.7 L 97.7 14.0 L 98.6 18.3 L 108.2 20.9 L 112.6 23.6 L 116.1 28.8 L 116.9 32.3 L 116.1 36.7 L 120.4 39.3 L 124.8 44.5 L 125.7 52.4 L 124.8 53.2 L 123.9 62.8 L 126.5 69.8 L 129.2 72.4 L 129.2 185.8 Z'
    },
    moulding: 37,
    size: 13
  },
  // Raghuveer (new chitra frame, devotional): warm cream field inside a double
  // crimson border with gold corner sunbursts, a jewelled gold sun-and-bow
  // emblem at the head, an oval jewelled portrait frame top-right, small gold
  // side cartouches, a sunburst in each bottom corner, and a large faint yantra
  // with Devanagari lettering behind the details. Distinct from 'kodanda'
  // (enamel sun, bow-and-arrow border) and 'dhanu' (terracotta bow inside a sun
  // disc, fine double rule). Source 864 x 1232 (ratio 0.7013, 0.82% off A4);
  // the page rectangle is 0.6941, 1.8% off, so the copy is A4 by margin only.
  // The source is ~95 dpi: the print copy is upscaled, not sharper. No
  // generator sparkle in the supplied art.
  // Prepared by scripts/prepare-frames.ts: crop { x: 43, y: 57, w: 788,
  // h: 1137 }, uniform scale 1.955 on a pure white 1588 x 2246 canvas -> 12
  // CSS px white at the sides, 5.5-6 at the top/bottom. The drawn crimson border
  // sits 38.5 CSS px from the left/right edges, 24.5 from the top and 35 from
  // the bottom: outside the 20 CSS px edge band on every side.
  // Measured on the print copy at 4x zoom (2 print px = 1 CSS px):
  //   - slot = the white opening inside the innermost rim of the oval frame:
  //     print x 1134-1376, y 272-607 -> CSS x 567, y 136, w 121.5, h 167.5.
  //   - the jewelled oval reaches CSS y 350 below the opening (46.5px), so
  //     moulding 46; it reaches ~19-21px left/right and ~26px above.
  //   - Strategy B: the emblem's lowest painted pixel (the arrow stand base) is
  //     CSS y 286.5; text.top = 296 clears it by ~10px. The oval then reaches
  //     into the box, so slotSpacer reserves it beside the header (69.5px tall,
  //     433px left for the name, over the 300px floor) and the body starts at
  //     y 365.5.
  //   - text.left/right = 72/75 clear the inner gold hairline (inner faces CSS
  //     x ~60 / ~727.5) by 12/8px and the small left finial (right edge ~64)
  //     by 8px. text.bottom = 186 ends the box at CSS y 937, ~10px above the
  //     bottom-corner sunburst rays (highest ray inside the box ~947) and 124px
  //     above the border's inner gold line (y 1061).
  //   - body is 647 x 641 CSS px, over the 400px floor in both directions.
  // Colours sampled from the art: paper #F6EFDD (field median 246,239,221);
  // accent #672510 (border crimson, 9.90:1 vs paper); rule #BA945E (gold
  // shading, decorative); ink #2B2116 (13.75:1 vs paper).
  // The faint lettering at the centre of the yantra watermark is kept as drawn:
  // the owner decision is still open (reference/raghuveer-REPORT.md).
  raghuveer: {
    motif: 'ram',
    paper: '#F6EFDD',
    accent: '#672510',
    rule: '#BA945E',
    ink: '#2B2116',
    text: { top: 296, right: 75, bottom: 186, left: 72 },
    slot: { x: 567, y: 136, w: 121.5, h: 167.5, shape: 'oval' },
    // Strategy B needs the header boxed to the left of the float, not merely
    // beside it: a wrapped long name centred over the full 647px would run
    // under the oval (x >= 548). 433 = 567 - 62 - 72 is the field beside it.
    headerMaxWidth: 433,
    moulding: 46,
    size: 14
  },
  // Balaji Murti (new chitra frame, R1-R13): soft warm cream field framed by a
  // continuous gold leaf border with corner chakra ornaments, the shankha-
  // namam-chakra triad at the head, an ornate gold oval frame with a deep red
  // interior for the portrait at top right (red gem at its apex), and a large
  // faint standing murti of Lord Venkateswara behind the details. Source
  // 864 x 1232 (ratio 0.7013, 0.81% off A4, ~105 dpi). Generator sparkle (a
  // translucent four-point logo over the bottom-right corner chakra, star
  // core ~x 792-811, y 1154-1180) is removed by pasting the flopped
  // bottom-left corner through a star-shaped mask (reference/
  // balaji-murti-sparkle-mask.png: the largest connected component of pixels
  // differing between the two corners by d>16, dilated 2px, feathered 1.5px);
  // verified clean at 400%. The two corners are not mirror-symmetric in
  // detail, so a plain feathered mirror was rejected (it smudged the corner
  // chakra's spokes). Uniform scale 1490/864 = 1.7245 (Lanczos + light
  // unsharp; upscaled, not sharper) on a pure white 1588 x 2246 canvas: the
  // outermost drawn pixel clears 24.5 CSS px on the sides and 30 CSS px
  // top/bottom, with zero bleed pixels below 245 in the outer 40-print-px
  // band (the 1.7454 scale let 1,881 230-248-level JPEG fringes land there).
  // Slot = the deep red interior, inside the innermost gold rim, measured on
  // the print copy at 4x zoom (2 print px = 1 CSS px): maroon core x 1156-
  // 1354, y 340-608; rim antialias at 1154-1158 / 1352-1358 / 336-342 /
  // 604-610. The slot covers the interior plus the full antialias ring
  // (nibbled 1-2 px into the rim's antialiased inner edge on every side) so
  // no rim or interior hairline can show through the photo's rounded clip:
  // CSS x 575.5, y 167, w 103.5, h 139. The opening is a portrait ellipse
  // (103.5 x 139 CSS px).
  // Moulding 37 = largest reach of the ornate frame past the opening toward
  // the text (frame bottom flourish at print y 681 vs opening bottom 603:
  // 73 print px = 36.5 CSS px, rounded up to 37; the gem at the apex reaches
  // ABOVE the opening and is not counted).
  // Strategy B (strategy A, text.top = slot bottom + clearance, overflowed
  // the absolute maximum load by 108px at size 13 with the default leading):
  // the box starts just below the namam disc (lowest painted pixel of the
  // triad, print y=468 = CSS 234), +10 clearance = 244; slotSpacer reserves
  // the ornate oval beside the header. slotSpacer is non-null here: slot
  // bottom 306 + clearance 53 = 359 > 244. The beside-set floor holds:
  // slot.x - clearance - left = 575.5 - 53 - 94 = 428.5 >= 300. The header is
  // left-aligned and capped at the field beside the frame (428 = slot.x -
  // clearance - text.left), the house pattern for right-side frames
  // (balaji-namam, jagannath-dark). Gap between the box top (244) and the
  // opening (306+) is deliberate: the header zone holds the shankha-
  // namam-chakra and belongs under the triad.
  // The 1.24 lineHeight scoped in chitra.tsx is the only extra density the
  // maximum load needs (size 13 with the 1.32 default overflows by 25px;
  // verified 1123px in en/hi/mr at the absolute maximum load). Left/right = 94
  // clear the leaf border's innermost tips (left tips x 172 print = 86 CSS
  // px; right tips x 1417 print = 708.5 CSS px) by ~8/8.5 CSS px; the corner
  // chakras' inward arms (x <= 259 print = 129.5 CSS at y 100-220 print and
  // y 2020-2140 print; and x >= 1328 print = 664 CSS on the right) stay
  // clear of the box, which runs y 244-1020; bottom = 103 leaves the box
  // 8.5 CSS px above the bottom border's innermost leaf tips (y 2057-2122
  // print = 1028.5-1061 CSS).
  // Colours sampled from the art: paper #F9F1DA (average of the clean field);
  // accent #6B4508 (a deeper gold in the disc-outline family (130,95,5),
  // 7.51:1 vs paper and 4.94:1 vs the darkest faint murti line (208,197,
  // 169) found under the text); rule #B8964A (frame gold, decorative); ink
  // #2B2116 (13.98:1 vs paper, 9.10:1 vs the murti line).
  'balaji-murti': {
    motif: 'balaji',
    paper: '#F9F1DA',
    accent: '#6B4508',
    rule: '#B8964A',
    ink: '#2B2116',
    text: { top: 244, right: 94, bottom: 103, left: 94 },
    slot: { x: 575.5, y: 167, w: 103.5, h: 139, shape: 'oval' },
    moulding: 37,
    size: 13,
    // Centre-aligned name collides with the right-side photo slot
    // (slot x=575.5, text left=94, clearance 53).
    headerAlign: 'left',
    headerMaxWidth: 428
  },
  // Shri Chakra (new chitra frame, R1-R13): soft warm cream field framed by a
  // dark navy stepped border with gold Celtic-knotwork bands and corner lotuses;
  // a golden royal crown (mukut) with an intertwined garland at the head; a
  // chamfered (octagonal) double-gold portrait frame top-right; and a large
  // faint Sri Yantra (bhupura gates, lotus ring, forty-three triangles) behind
  // the details on cream. Source image_dd5e0e78.jpg (896 x 1200, ratio 0.7467,
  // 5.6% off A4, ~108 dpi). The 20-24 px off-white artefact border was cropped
  // away (crop 21,23,855,1154), then the art was upscaled with a uniform scale
  // 1502/855 = 1.7567 (Lanczos + light unsharp; upscaled, not sharper) centred
  // on pure white: drawn pixel clears 20.5/20/54/53.5 CSS px L/R/T/B (measured;
  // zero non-white pixels in the outer 40-print-px band). Generator sparkle
  // (four-point logo over the bottom-right corner lotus) removed by pasting the
  // bottom-left corner flopped about the corner-pair flip axis 896 through the
  // star silhouette (reference/shri-chakra-sparkle-mask.png); the underlying
  // lotus is byte-identical art. Verified clean at 9x/12x.
  // Opening = inside the innermost (thin) gold line, measured on the print copy
  // at 4x zoom (2 print px = 1 CSS px): inner line left x 1057-1061, right
  // x 1364-1368, top y 296-300, bottom y 717-723; the slot nibbles 2-3 px into
  // the inner line so no cream hairline survives at 400%. The chamfer
  // shoulders are traced from the drawn inner face (top-left joint (1062,338)
  // to (1092,299); top-right (1332,299) to (1364,338); mirrored at the
  // bottom), each point pushed 2-3 px into the line; vertical/horizontal faces
  // sit 2-3 px inside the lines. Moulding 10 CSS px = largest reach of the drawn
  // frame past the opening toward the text (outer line outer faces to opening
  // inner faces: left/right/top/bottom 20/19/19/19 print px). slotSpacer
  // returns non-null (slot bottom 359.5 + clearance 26 = 385.5 > text.top 251):
  // it reserves the chamfered frame beside the head and the clear:both body
  // starts at CSS y 385.5, giving the body the ~110px the maximum load needs.
  // The header sits left-aligned beside the frame
  // (headerMaxWidth 342 = slot.x - clearance - left), below the crown
  // (crown's lowest painted pixel is CSS y 241; text.top 251 gives 10px).
  // Strategy B (strategy A overflowed the absolute maximum load by 126px in
  // en and 17px in hi/mr even at size 13); no containHeader (the full header
  // fits left of the frame, unlike jagannath).
  // Text box sides = 162 CSS px: clear the mid-band border inner edges
  // (CSS 32.5/761.3) by ~130 px, and — the binding constraint — clear the
  // bottom corner steps: the box must end before y CSS 981-990 and the sides
  // must stay right of the x=164-source step's inner face over the rows where
  // the box overlaps it (source y 1040-1076, innerL=164: box left at source
  // 179 = CSS 161.3, 8.4px past the step's inner face; right side at source 708
  // < 732, the matching right-side step face). The box bottom at CSS y 981
  // sits 9 CSS px above the topmost dark pixel of the bottom border across the
  // box span (CSS 990). Header top at CSS 251 sits 10px below the crown's
  // lowest painted pixel; the clear:both body starts at CSS 386 (slot bottom
  // 360 + clearance 26), which also clears the frame's outer face (368).
  // Colours sampled from the art: paper #F7F3E8 (field median lum 244);
  // accent #6B4A22 (frame/crown gold darkened from sampled #A4854F at 3.13:1
  // to 7.21:1 vs paper and 5.18:1 vs the darkest yantra line, lum 208 — #7A5A1E
  // read 4.11 there, under the 4.5 floor; same hue family, deep gold); rule
  // #B8964A (sampled light frame gold, decorative); ink #2B2116 (14.22:1 vs
  // paper; 10.22:1 vs the darkest yantra line, lum 208). No new colours.
  'shri-chakra': {
    motif: 'sri',
    paper: '#F7F3E8',
    accent: '#6B4A22',
    rule: '#B8964A',
    ink: '#2B2116',
    text: { top: 251, right: 162, bottom: 142, left: 162 },
    slot: {
      x: 530.5, y: 149.5, w: 152, h: 210, shape: 'path',
      path: 'M 15.5 0 L 135.5 0 L 151.5 19.5 L 151.5 188 L 135.5 209.5 L 15.5 209.5 L 0 188 L 0 19.5 Z'
    },
    moulding: 10,
    // Size 13 (the repo floor, used with fit evidence): the sample overflowed
    // en by 113px at size 14 (hi/mr fit at 1123) and the absolute maximum
    // load overflowed by 455px in en / 293px in hi at the default leading,
    // and still by 126px in en / 17px in hi at size 13 with the dense
    // shri-chakra kit in chitra.tsx (lineHeight 1.1, name 24px/lh 1.0, section
    // margin 2, columnGap 16, h2 14px, header margin 4). Strategy B was
    // therefore used: text.top = 251 (crown's lowest painted pixel is CSS y
    // 241), and slotSpacer reserves the chamfered frame beside the head
    // while the body starts at 386 — the same space the body needs. Strategy
    // A and pure-type trims cannot reach a 126px deficit.
    size: 13,
    // The beside-set head would collide with the drawn frame at centre
    // alignment; cap it to the field left of the opening.
    headerAlign: 'left',
    headerMaxWidth: 342
  }
};

/** Text keeps 16px from the drawn photo frame. Measured from the opening, so the
 *  frame's own moulding is added: from the opening alone, 16 left
 *  Siddhivinayak's right column 5px from its frame. */
export function clearance(f: ChitraFrame): number {
  return (f.moulding ?? 14) + 16;
}

/**
 * The float that keeps the head clear of a photo reaching down into the text
 * box, or null when the photo ends above it. Width is measured from the text
 * box's right edge, where the float sits.
 */
export function slotSpacer(f: ChitraFrame): { w: number; h: number } | null {
  const clear = clearance(f);
  const bottom = f.slot.y + f.slot.h + clear;
  if (bottom <= f.text.top) return null;
  return { w: SHEET.w - f.text.right - (f.slot.x - clear), h: bottom - f.text.top };
}
