# Vimśottarī Dasha Timeline Design System

**Role:** timing sequence and period overview
**Status:** future report module
**Type:** timeline/table, not a geometric chart

## Design goal

Present Dasha as a calm reading aid, not as a dense spreadsheet. The biodata frame should remain visible around the timeline.

## Layout

- Desktop: horizontal major-period timeline with a detail table below.
- Mobile: vertical timeline with expandable rows.
- Print: timeline across the page width, followed by two-column period details.
- Use one accent color for the active/current period and neutral ink for all others.
- Use pattern or label, not color alone, for the active period.

## Example data for visual reference

Illustrative sequence only; dates are placeholders for visual composition.

| Major period | Start | End | Duration | Display |
|---|---|---|---:|---|
| Venus | 2018-04-12 | 2038-04-12 | 20 years | `Ve` |
| Sun | 2038-04-12 | 2044-04-12 | 6 years | `Su` |
| Moon | 2044-04-12 | 2054-04-12 | 10 years | `Mo` |
| Mars | 2054-04-12 | 2061-04-12 | 7 years | `Ma` |
| Rahu | 2061-04-12 | 2079-04-12 | 18 years | `Ra` |

Example current sub-period:

```text
Major: Venus
Sub-period: Mercury
Start: 2025-02-10
End: 2027-12-12
```

## Frame integration

- Match the timeline rule to the frame border.
- Use a small graha glyph and text label in every period.
- Avoid a neon “progress bar” style in traditional frames.
- Keep the footer method note separate from the visual timeline.

## States

| State | Treatment |
|---|---|
| no Dasha data | show an empty-state explanation, not a fake timeline |
| current period known | highlight with pattern, bold label, and accessible text |
| approximate birth time | show an uncertainty note beside the timeline |
| mobile | stack periods; do not force horizontal overflow |

## Nano Banana prompts

### English

```text
Create one A4 portrait Dasha timeline design reference using the attached biodata frame as the exact visual source. Preserve the frame’s paper, border, typography, spacing, line weight, and cultural motif language. Design a calm Vimśottarī Dasha timing section, not a geometric horoscope chart: a horizontal major-period timeline with a compact detail table beneath it, suitable for a traditional biodata report.

This is a visual design reference, not an astronomical calculation. Use these example periods exactly: Venus 2018-04-12 to 2038-04-12; Sun 2038-04-12 to 2044-04-12; Moon 2044-04-12 to 2054-04-12; Mars 2054-04-12 to 2061-04-12; Rahu 2061-04-12 to 2079-04-12. Show current sub-period Venus–Mercury from 2025-02-10 to 2027-12-12.

Use one restrained accent for the current period and labels or patterns so meaning does not depend on color. Do not invent extra periods, interpretations, western zodiac icons, neon progress bars, 3D effects, or device mockups.
```

### Hindi

```text
संलग्न बायोडाटा फ्रेम को सटीक दृश्य स्रोत मानकर एक A4 पोर्ट्रेट दशा टाइमलाइन डिज़ाइन रेफरेंस बनाइए। फ्रेम का कागज़, बॉर्डर, टाइपोग्राफी, स्पेसिंग, रेखा की मोटाई और सांस्कृतिक मोटिफ़ भाषा बनाए रखें। ज्यामितीय कुंडली चार्ट नहीं, बल्कि शांत विम्शोत्तरी दशा टाइमिंग सेक्शन बनाइए: क्षैतिज मुख्य-दशा टाइमलाइन और नीचे छोटा विवरण-तक्ता।

यह केवल दृश्य डिज़ाइन रेफरेंस है, खगोलीय गणना नहीं। इन उदाहरण अवधियों का ठीक उपयोग करें: शुक्र 2018-04-12 से 2038-04-12; सूर्य 2038-04-12 से 2044-04-12; चंद्र 2044-04-12 से 2054-04-12; मंगल 2054-04-12 से 2061-04-12; राहु 2061-04-12 से 2079-04-12। वर्तमान अंतर-दशा शुक्र–बुध 2025-02-10 से 2027-12-12 दिखाएँ।

वर्तमान अवधि के लिए एक संयमित रंग रखें और अर्थ के लिए लेबल या पैटर्न भी दें। अतिरिक्त अवधि, व्याख्या, पश्चिमी राशि आइकन, चमकीली प्रोग्रेस बार, 3D प्रभाव या डिवाइस मॉकअप न बनाइए।
```

### Marathi

```text
जोडलेल्या बायोडाटा फ्रेमला अचूक दृश्य स्रोत मानून A4 पोर्ट्रेट दशा टाइमलाइन डिझाइन रेफरन्स तयार करा. फ्रेमचा कागद, बॉर्डर, टायपोग्राफी, स्पेसिंग, रेषांची जाडी आणि सांस्कृतिक मोटिफ भाषा कायम ठेवा. भौमितिक कुंडली चार्ट न बनवता शांत विम्शोत्तरी दशा टाइमिंग विभाग तयार करा: आडवी मुख्य-दशा टाइमलाइन आणि खाली छोटा तपशील तक्ता.

हे फक्त दृश्य डिझाइन रेफरन्स आहे, खगोलीय गणना नाही. या उदाहरण कालावधी तंतोतंत वापरा: शुक्र 2018-04-12 ते 2038-04-12; सूर्य 2038-04-12 ते 2044-04-12; चंद्र 2044-04-12 ते 2054-04-12; मंगळ 2054-04-12 ते 2061-04-12; राहू 2061-04-12 ते 2079-04-12। सध्याची अंतर्दशा शुक्र–बुध 2025-02-10 ते 2027-12-12 दाखवा.

सध्याच्या कालावधीसाठी एक संयत अॅक्सेंट वापरा आणि अर्थ फक्त रंगावर अवलंबून राहू नये म्हणून लेबल किंवा पॅटर्न द्या. अतिरिक्त कालावधी, अर्थनिर्णय, पाश्चात्त्य राशी आयकॉन, चमकदार प्रोग्रेस बार, 3D प्रभाव किंवा डिव्हाइस मॉकअप तयार करू नका.
```
