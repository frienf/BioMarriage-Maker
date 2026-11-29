# D1 Rāśi Chart Design System

**Role:** primary birth chart
**Status:** current chart module
**House convention:** whole-sign
**Calculation metadata:** Lahiri ayanāṃśa, mean Rahu/Ketu

## Design goal

Make D1 the visual anchor of the Kundli page. It should be immediately recognizable as a twelve-house Vedic chart while inheriting the selected biodata frame.

Recommended default for Maharashtra-oriented templates: **North Indian diamond geometry**. Keep a South Indian square variant available without changing chart data.

## Layout

### North Indian variant

- Chart box: 420 × 420 px preview, 520 × 520 px print.
- Outer square with two diagonals.
- Four corner-to-center diagonals create twelve diamond/triangular house regions.
- Houses are fixed by position; signs rotate around the chart from Lagna.
- Put the Lagna marker in the first-house region with a small `Lagna` pill or `Asc`.
- Put graha codes on separate lines; degrees sit on the same line only when space allows.

### South Indian variant

- Fixed sign boxes in a 4 × 4 outer grid with the four central boxes left open.
- Signs remain fixed by box; houses are annotated from the Lagna.
- Use this only when the template or user explicitly requests South Indian style.

## Label priority

1. Lagna
2. Sun, Moon
3. Rahu, Ketu
4. Mars, Mercury, Jupiter, Venus, Saturn
5. degree
6. nakshatra and pada

If a house is crowded, preserve all grahas but move degree and nakshatra detail to the adjacent detail rail.

## Example data for visual reference

Illustrative only; do not use as a computed customer chart.

| Item | Sign | House | Degree | Nakshatra | Pada | Display |
|---|---|---:|---:|---|---:|---|
| Lagna | Cancer | 1 | 14°22′ | Pushya | 2 | `Lagna` |
| Sun | Leo | 2 | 12°18′ | Magha | 4 | `Su 12°` |
| Moon | Scorpio | 5 | 24°06′ | Jyeshtha | 3 | `Mo 24°` |
| Mars | Virgo | 3 | 03°41′ | Uttara Phalguni | 3 | `Ma 03°` |
| Mercury | Leo | 2 | 18°52′ | Purva Phalguni | 2 | `Me 18°` |
| Jupiter | Aries | 10 | 09°27′ | Ashwini | 3 | `Ju 09°` |
| Venus | Cancer | 1 | 27°10′ | Ashlesha | 3 | `Ve 27°` |
| Saturn | Capricorn | 7 | 16°34′ | Shravana | 2 | `Sa 16°` |
| Rahu | Taurus | 11 | 05°19′ | Krittika | 2 | `Ra 05°` |
| Ketu | Scorpio | 5 | 05°19′ | Anuradha | 1 | `Ke 05°` |

## Frame integration

- Give the chart the largest uninterrupted surface on the page.
- Match the chart stroke to the template's primary frame line.
- Use the frame accent only for Lagna and the chart title.
- Keep corner ornaments outside the chart bounding box.
- If the template has a floral or devotional header, repeat only one small motif beside the title.

## Detail rail

Below or beside the chart, show:

1. “D1 Rāśi / Birth chart”
2. birth place and local time, if available
3. compact graha table
4. calculation flags
5. short method/disclaimer

## Nano Banana prompts

### English

```text
Create a single A4 portrait Kundli design reference using the attached biodata frame as the exact visual source. Design a refined North Indian D1 Rāśi chart that feels native to the frame: preserve its paper color, border geometry, typography mood, line weight, ornament spacing, and cultural motifs. Use a clean flat front-facing page, not a device mockup and not a collage.

This is a visual design reference, not an astronomical calculation. Use these example placements exactly:
Lagna Cancer 14°22′; Sun Leo house 2 at 12°18′; Moon Scorpio house 5 at 24°06′; Mars Virgo house 3 at 03°41′; Mercury Leo house 2 at 18°52′; Jupiter Aries house 10 at 09°27′; Venus Cancer house 1 at 27°10′; Saturn Capricorn house 7 at 16°34′; Rahu Taurus house 11 at 05°19′; Ketu Scorpio house 5 at 05°19′.

Show a twelve-house diamond chart, clear Lagna marker, graha abbreviations, degrees, and a restrained detail rail. Keep every label legible and inside the frame. Do not add planets, signs, decorative zodiac wheels, western horoscope symbols, or unrelated gradients. Add a small footer note that placements are for reference and should be confirmed with an astrologer.
```

### Hindi

```text
संलग्न बायोडाटा फ्रेम को सटीक दृश्य संदर्भ मानकर एक A4 पोर्ट्रेट कुंडली डिज़ाइन रेफरेंस बनाइए। फ्रेम का कागज़, बॉर्डर की ज्यामिति, टाइपोग्राफी का मूड, लाइन की मोटाई, आभूषणों की दूरी और सांस्कृतिक मोटिफ़ जस के तस रखें। उसी शैली में एक सुरुचिपूर्ण उत्तर भारतीय D1 राशि कुंडली बनाइए। केवल एक साफ़, सामने से दिखने वाला पेज दें; डिवाइस मॉकअप या असंबंधित कोलाज नहीं।

यह केवल दृश्य डिज़ाइन रेफरेंस है, खगोलीय गणना नहीं। इन उदाहरण स्थितियों का ठीक उपयोग करें:
लग्न कर्क 14°22′; सूर्य सिंह भाव 2 में 12°18′; चंद्र वृश्चिक भाव 5 में 24°06′; मंगल कन्या भाव 3 में 03°41′; बुध सिंह भाव 2 में 18°52′; गुरु मेष भाव 10 में 09°27′; शुक्र कर्क भाव 1 में 27°10′; शनि मकर भाव 7 में 16°34′; राहु वृषभ भाव 11 में 05°19′; केतु वृश्चिक भाव 5 में 05°19′।

बारह भावों वाला डायमंड चार्ट, स्पष्ट लग्न चिन्ह, ग्रह संक्षेप, डिग्री और संयमित विवरण-खंड दिखाइए। सभी लेबल फ्रेम के भीतर स्पष्ट रहें। अतिरिक्त ग्रह, पश्चिमी राशि चिन्ह, सजावटी राशि-चक्र या अनावश्यक ग्रेडिएंट न जोड़ें। नीचे लिखें कि स्थितियाँ केवल संदर्भ के लिए हैं और ज्योतिषी से पुष्टि की जानी चाहिए।
```

### Marathi

```text
जोडलेल्या बायोडाटा फ्रेमला अचूक दृश्य संदर्भ मानून A4 पोर्ट्रेट कुंडली डिझाइन रेफरन्स तयार करा. फ्रेमचा कागद, बॉर्डरची भूमिती, टायपोग्राफीचा मूड, रेषेची जाडी, अलंकारांची मोकळी जागा आणि सांस्कृतिक मोटिफ जसेच्या तसे ठेवा. त्याच शैलीत सुसंस्कृत उत्तर भारतीय D1 राशी कुंडली तयार करा. फक्त स्वच्छ, समोरून दिसणारे एक पान द्या; डिव्हाइस मॉकअप किंवा असंबंधित कोलाज नको.

हे फक्त दृश्य डिझाइन रेफरन्स आहे, खगोलीय गणना नाही. ही उदाहरण स्थिती तंतोतंत वापरा:
लग्न कर्क 14°22′; सूर्य सिंह भाव 2 मध्ये 12°18′; चंद्र वृश्चिक भाव 5 मध्ये 24°06′; मंगळ कन्या भाव 3 मध्ये 03°41′; बुध सिंह भाव 2 मध्ये 18°52′; गुरु मेष भाव 10 मध्ये 09°27′; शुक्र कर्क भाव 1 मध्ये 27°10′; शनि मकर भाव 7 मध्ये 16°34′; राहू वृषभ भाव 11 मध्ये 05°19′; केतू वृश्चिक भाव 5 मध्ये 05°19′।

बारा भावांचा डायमंड चार्ट, स्पष्ट लग्न चिन्ह, ग्रहांची संक्षिप्त नावे, अंश आणि संयत तपशील विभाग दाखवा. सर्व मजकूर फ्रेमच्या आत स्पष्ट राहू द्या. अतिरिक्त ग्रह, पाश्चात्त्य राशी चिन्हे, सजावटीचे राशिचक्र किंवा अनावश्यक ग्रेडिएंट जोडू नका. तळाशी स्थिती केवळ संदर्भासाठी असून ज्योतिषाचा सल्ला घ्यावा अशी नोंद द्या.
```
