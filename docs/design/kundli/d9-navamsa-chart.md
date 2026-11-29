# D9 Navāṃśa Chart Design System

**Role:** marriage, partnership, and dharma divisional chart
**Status:** future report module
**Rule:** D9 data is derived from the approved calculation engine; this document defines only presentation.

## Design goal

D9 should feel like a companion chart to D1, not a second competing hero. Use the same frame language and a quieter visual hierarchy.

## Layout

- Recommended placement: right-side or lower companion panel after D1.
- Preview size: 320 × 320 px.
- Print size: 380 × 380 px.
- Use the same North/South geometry selected for D1.
- Title: `D9 Navāṃśa` / `नवांश` / `नवांश`.
- Use a slightly lighter line weight than D1.
- Use a small “divisional chart” badge so it is not mistaken for the birth chart.

## Example data for visual reference

Illustrative D9 placements only; not derived customer data.

| Item | D9 sign | D9 house | Display |
|---|---|---:|---|
| D9 Lagna | Libra | 1 | `Lagna` |
| Sun | Capricorn | 4 | `Su` |
| Moon | Pisces | 6 | `Mo` |
| Mars | Sagittarius | 3 | `Ma` |
| Mercury | Aquarius | 5 | `Me` |
| Jupiter | Cancer | 10 | `Ju` |
| Venus | Taurus | 8 | `Ve` |
| Saturn | Virgo | 12 | `Sa` |
| Rahu | Gemini | 9 | `Ra` |
| Ketu | Sagittarius | 3 | `Ke` |

Keep D9 sign labels and house mapping visible in the detail rail. Do not add interpretations such as “good marriage” to the visual reference.

## Frame integration

- Use a reduced ornament density compared with D1.
- Keep the D1 and D9 charts aligned to the same left edge.
- Use the frame accent as a thin title rule, not a filled panel.
- If the frame is highly ornate, place D9 on a quiet paper surface to protect readability.

## Empty and crowded cells

- Empty cells remain blank except for a faint sign/house reference.
- Two grahas share a cell with a vertical stack.
- Three or more grahas use codes only; degrees move to the detail rail.
- Never shrink below 10 px for print labels.

## Nano Banana prompts

### English

```text
Using the attached biodata frame as the exact visual reference, create one A4 portrait design page showing a refined D9 Navāṃśa divisional Kundli. It must look like a quiet companion to the frame-matched D1 chart: reuse the same paper, borders, typography, line language, ornament logic, and cultural mood, but reduce visual weight so D1 remains primary.

This is a visual design reference, not an astronomical calculation. Use these example D9 placements exactly: D9 Lagna Libra house 1; Sun Capricorn house 4; Moon Pisces house 6; Mars Sagittarius house 3; Mercury Aquarius house 5; Jupiter Cancer house 10; Venus Taurus house 8; Saturn Virgo house 12; Rahu Gemini house 9; Ketu Sagittarius house 3.

Show a compact twelve-house North Indian chart with a small “D9 Navāṃśa” title, a divisional-chart badge, and a legible detail rail. Keep empty cells calm and crowded cells stacked. Do not add interpretations, western zodiac symbols, extra planets, 3D effects, or unrelated modern UI cards. Use a flat front-facing A4 page.
```

### Hindi

```text
संलग्न बायोडाटा फ्रेम को सटीक दृश्य संदर्भ मानकर एक A4 पोर्ट्रेट पेज बनाइए जिसमें सुसंस्कृत D9 नवांश विभाजित कुंडली हो। यह फ्रेम-मिलान वाली D1 कुंडली की शांत साथी लगे: वही कागज़, बॉर्डर, टाइपोग्राफी, रेखा-भाषा, अलंकरण और सांस्कृतिक मूड रखें, लेकिन दृश्य भार कम रखें ताकि D1 मुख्य रहे।

यह केवल दृश्य डिज़ाइन रेफरेंस है, खगोलीय गणना नहीं। इन उदाहरण D9 स्थितियों का ठीक उपयोग करें: D9 लग्न तुला भाव 1; सूर्य मकर भाव 4; चंद्र मीन भाव 6; मंगल धनु भाव 3; बुध कुंभ भाव 5; गुरु कर्क भाव 10; शुक्र वृषभ भाव 8; शनि कन्या भाव 12; राहु मिथुन भाव 9; केतु धनु भाव 3।

छोटा बारह-भाव उत्तर भारतीय चार्ट, “D9 नवांश” शीर्षक, विभाजित-चार्ट बैज और स्पष्ट विवरण-खंड दिखाइए। खाली भाव शांत रखें और भीड़ वाले भावों में ग्रहों को क्रम से रखें। कोई व्याख्या, पश्चिमी राशि चिन्ह, अतिरिक्त ग्रह, 3D प्रभाव या असंबंधित आधुनिक कार्ड न जोड़ें।
```

### Marathi

```text
जोडलेल्या बायोडाटा फ्रेमला अचूक दृश्य संदर्भ मानून A4 पोर्ट्रेट पान तयार करा ज्यामध्ये सुसंस्कृत D9 नवांश विभागीय कुंडली असेल. ही फ्रेमशी जुळणाऱ्या D1 कुंडलीची शांत साथीदार वाटली पाहिजे: तोच कागद, बॉर्डर, टायपोग्राफी, रेषांची भाषा, अलंकार आणि सांस्कृतिक मूड ठेवा; मात्र D1 मुख्य राहील इतके दृश्य वजन कमी ठेवा.

हे फक्त दृश्य डिझाइन रेफरन्स आहे, खगोलीय गणना नाही. या उदाहरण D9 स्थिती तंतोतंत वापरा: D9 लग्न तुला भाव 1; सूर्य मकर भाव 4; चंद्र मीन भाव 6; मंगळ धनु भाव 3; बुध कुंभ भाव 5; गुरु कर्क भाव 10; शुक्र वृषभ भाव 8; शनि कन्या भाव 12; राहू मिथुन भाव 9; केतू धनु भाव 3।

लहान बारा-भाव उत्तर भारतीय चार्ट, “D9 नवांश” शीर्षक, विभागीय-चार्ट बॅज आणि स्पष्ट तपशील विभाग दाखवा. रिकामे भाव शांत ठेवा आणि गर्दीच्या भावातील ग्रह उभ्या क्रमाने मांडा. कोणतेही अर्थनिर्णय, पाश्चात्त्य राशी चिन्हे, अतिरिक्त ग्रह, 3D प्रभाव किंवा असंबंधित आधुनिक कार्ड जोडू नका.
```
