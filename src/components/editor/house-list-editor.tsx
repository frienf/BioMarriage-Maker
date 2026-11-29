'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { DocLocale } from '@/lib/biodata';
import { kundliLabels } from '@/lib/kundli/labels';
import { GRAHAS, type Graha, type Kundli } from '@/lib/kundli/types';
import { houseOfSign, signOfHouse } from '@/templates/kundli/geometry';

export function HouseListEditor({
  value,
  locale,
  onChange
}: {
  value: Kundli;
  locale: DocLocale;
  onChange: (next: Kundli) => void;
}) {
  const t = useTranslations('editor');
  const labels = kundliLabels(locale);
  const [selectedHouse, setSelectedHouse] = useState(1);
  const lagna = value.chart.lagna ?? 0;
  const selectedSign = value.style === 'north' ? signOfHouse(selectedHouse, lagna) : selectedHouse - 1;

  const moveGraha = (graha: Graha) => {
    const sign = selectedSign;
    const grahas = { ...value.chart.grahas, [graha]: { ...value.chart.grahas[graha], sign } };
    if (graha === 'rahu') grahas.ketu = { ...grahas.ketu, sign: (sign + 6) % 12 };
    if (graha === 'ketu') grahas.rahu = { ...grahas.rahu, sign: (sign + 6) % 12 };
    onChange({ ...value, chart: { ...value.chart, grahas } });
  };

  return (
    <section aria-labelledby="kundli-houses-title" style={{ gridColumn: '1 / -1', display: 'grid', gap: 12 }}>
      <h2 id="kundli-houses-title" style={{ fontSize: 20, margin: 0 }}>{t('kundli.housesTitle')}</h2>
      <p className="small muted">{t('kundli.housesHint')}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: 8 }}>
        {Array.from({ length: 12 }, (_, index) => {
          const house = index + 1;
          const sign = value.style === 'north' ? signOfHouse(house, lagna) : index;
          return (
            <button
              key={house}
              type="button"
              data-kundli-house={house}
              aria-pressed={selectedHouse === house}
              className="btn btn-outline"
              style={{ minHeight: 48, borderColor: selectedHouse === house ? 'var(--teal-600)' : undefined }}
              onClick={() => setSelectedHouse(house)}
            >
              {t('kundli.house', { house })}<br />
              <span className="small">{labels.sign[sign]}</span>
            </button>
          );
        })}
      </div>
      <fieldset style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8 }}>
        <legend>{t('kundli.placeIn', { house: selectedHouse, sign: labels.sign[selectedSign] })}</legend>
        {GRAHAS.map((graha) => {
          const currentHouse = value.style === 'north'
            ? houseOfSign(value.chart.grahas[graha].sign, lagna)
            : value.chart.grahas[graha].sign + 1;
          const placed = currentHouse === selectedHouse;
          return (
            <button
              key={graha}
              type="button"
              aria-pressed={placed}
              data-kundli-graha={graha}
              className="radio-card"
              style={{ minHeight: 48, borderColor: placed ? 'var(--teal-600)' : undefined }}
              onClick={() => moveGraha(graha)}
            >
              {labels.graha[graha].name}
            </button>
          );
        })}
      </fieldset>
    </section>
  );
}
