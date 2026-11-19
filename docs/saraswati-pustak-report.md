# Saraswati Pustak — template proof

**Source:** `Design Template/image_500d63f7.jpg` (864 × 1232, sRGB, ~105 dpi at A4). **Slug:** `saraswati-pustak`. One devotional Chitra template, ₹49, one A4 page, English/Hindi/Marathi. It reuses the existing Saraswati invocation and fonts; no existing frame artwork was changed.

## Artwork and geometry

- The open book and lotuses, left sage vine, and rose-gold rectangular photo frame are retained. There is no central watermark or baked name bar. The bottom-right generator hamsa/“4%” mark is removed by feathering a clone of *blank textured paper* (source 650,650) into source box 695,1045–840,1210. Mirroring the left corner would have copied the sacred vine into the repair. The prepared area at 4× is in `reference/saraswati-pustak-repair-4x.png`.
- `npm run frames -- saraswati-pustak` produces `assets/frames/saraswati-pustak.jpg` (1588 × 2246, 377,401 bytes, outside `public/`) and `public/frames/saraswati-pustak.jpg` (600 px wide, 43,089 bytes). The photo opening stays empty and white until a photo is supplied.
- The source is 0.82% narrower than A4. It is uniformly upscaled 1504/864 ≈ 1.741×, centred on pure white: art 1504 × 2145, approximately 42/42 print px left/right and 51/50 top/bottom (≥20 CSS px). Lanczos plus light unsharp improves rendering, **not source resolution**; a higher-resolution original would give finer printed lines.
- Measured on the **prepared print copy** (print pixels ÷ 2 = CSS pixels): inner frame rule x≈1175–1178 and 1461–1464, y≈141–143 and 516–519; bottom lotus ends at y≈538. The photo slot is `{x:590,y:72,w:140,h:186}`, rect, moulding 12; its visible placement is shown in `reference/saraswati-pustak-photo-landscape.png`.
- The left vine's coloured reach in the body zone ends around print x=349 (CSS x≈175). Text begins at x=195, 20 px clear; header starts at y=290, 21 px below the frame's last lotus. Insets are `{top:290,right:65,bottom:46,left:195}` (534 × 787 CSS px). No new plate, emblem, border, or watermark was drawn. `reference/saraswati-pustak-measure-overlay.png` marks these boundaries.
- Field swatches sampled/adapted from the print: paper `#F8FAF5`, copper accent `#795447` (**6.30:1** against paper), rule `#A98270`, dark ink `#252923` (**14.07:1** against paper). The lighter frame copper was not used for text.

## Render evidence

| Check | Result |
| --- | --- |
| Sample print, en/hi/mr, no photo | 1123 px `article.scrollHeight` in all three; `reference/saraswati-pustak-sample-{en,hi,mr}.png` |
| Full-field stress fixture (60-character English name, three education rows, four siblings, all optional sections, long paragraphs, photo), en/hi/mr | 1123 px in all three; body bottom y≈988/907/917; `reference/saraswati-pustak-maximum-{en,hi,mr}.png`. Longer permitted inputs still rely on the existing overflow warning. |
| Fit adjustment | Default 14 px/1.32 leading overflowed +193/+27/+46 px (en/hi/mr). Scoped 13 px/1.1 leading, 14 px section heads, 16 px column gap and tighter section rhythm fit all locales; no field dropped. |
| Locale × photo aspect ratio | All nine en/hi/mr × landscape/square/portrait stress-fixture combinations: photo decoded, `object-fit: cover`, box [590,72,140,186], sheet 1123 px, body ends inside the text box; screenshots include `reference/saraswati-pustak-photo-{landscape,square,portrait}.png`, `reference/saraswati-pustak-hi-portrait-maximum.png`, and `reference/saraswati-pustak-mr-square-maximum.png` |
| PDFs | `proofs/saraswati-pustak-{en,hi,mr}.pdf`: 1 A4 page each (401,199 / 411,144 / 411,777 bytes); made through the app's print route with print backgrounds. Each PDF has font/ToUnicode maps and one raster image (the frame), rather than a flattened-page image. |
| Overlay | `reference/saraswati-pustak-source-overlay-50.png`: the source and prepared art register without duplicated borders/emblem. Its *faint logo* is from the original source's 50% layer, not the prepared print. The 4× prepared repair crop was inspected separately and has no visible mark. |
| Mobile detail | `reference/saraswati-pustak-detail-{en,hi}-mobile.png` at 390 px; readable preview, price and localized title |
| Print DOM accessibility | en/hi/mr articles declare the matching language, each has one `h1` and 6–7 section headings, and the decorative frame is `alt="" aria-hidden="true"`; accent and ink exceed 4.5:1 on the sampled paper colour |
| Public access | `/frames/saraswati-pustak.jpg` serves the 43,089-byte preview (200); `/assets/frames/saraswati-pustak.jpg` returns 404 |
| Grayscale screen proof | `reference/saraswati-pustak-maximum-en-grey.png` keeps text and fine rules visible in a simulated monochrome view; this is not an inkjet/laser print test |
| Automated checks | `npm test` 140/140, `npm run typecheck` clean, `npm run lint` no errors/warnings; targeted test scans the complete 40-print-px edge and the repaired paper |

**Outstanding gates:** Print an actual sheet on both an inkjet and laser printer before approving the fine lotus lines and copper colour. The supplied JPEG is only ~105 dpi at A4. A paid order/checkout and a production/serverless build were not exercised; the print proof uses the development sample route. As with the existing Chitra frames, deployments must include `assets/frames/` for server-side print rendering.
