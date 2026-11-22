'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { Biodata, DocLocale } from '@/lib/biodata';
import { kundliLabels } from '@/lib/kundli/labels';
import { SAMPLE_MANUAL } from '@/lib/kundli/samples';
import type { ChartStyle, Kundli } from '@/lib/kundli/types';
import { ScaledSheet, TemplateSheet } from '@/templates/render';
import { Fieldset, Select } from './fields';
import { HouseListEditor } from './house-list-editor';
import { KundliCalculate } from './kundli-calculate';

export function KundliStep({
  data,
  locale,
  value,
  onChange
}: {
  data: Biodata;
  locale: DocLocale;
  value: Kundli | undefined;
  onChange: (next: Kundli | undefined) => void;
}) {
  const t = useTranslations('editor');
  const tc = useTranslations('common');
  const labels = kundliLabels(locale);
  const previewData = value ? { ...data, kundli: value } : null;
  const [mode, setMode] = useState<'calculate' | 'manual'>(value?.mode === 'manual' ? 'manual' : 'calculate');

  const useManual = () => {
    setMode('manual');
    onChange(value?.mode === 'manual' ? value : SAMPLE_MANUAL);
  };

  return (
    <section data-kundli-editor style={{ gridColumn: '1 / -1', display: 'grid', gap: 20 }}>
      <label className="radio-card" style={{ minHeight: 52 }}>
        <input
          id="kundli-add"
          name="kundli-add"
          type="checkbox"
          checked={value !== undefined}
          aria-describedby="kundli-opt-in-hint"
          onChange={(event) => {
            if (event.target.checked) {
              setMode('calculate');
              onChange(SAMPLE_MANUAL);
            } else {
              onChange(undefined);
            }
          }}
        />
        {t('kundli.add')}
      </label>
      <p id="kundli-opt-in-hint" className="small muted">{t('kundli.manualOnly')}</p>

      {value ? (
        <>
          <fieldset>
            <legend>{t('kundli.mode')}</legend>
            <label className="radio-card" style={{ minHeight: 48 }}>
              <input id="kundli-mode-calculate" type="radio" name="kundli-mode" checked={mode === 'calculate'} onChange={() => setMode('calculate')} />
              {t('kundli.calculate')}
            </label>
            <label className="radio-card" style={{ minHeight: 48 }}>
              <input id="kundli-mode-manual" type="radio" name="kundli-mode" checked={mode === 'manual'} onChange={useManual} />
              {t('kundli.manual')}
            </label>
          </fieldset>
          {mode === 'calculate' ? (
            <KundliCalculate data={data} value={value} onChange={onChange} onManual={useManual} />
          ) : null}
          <Fieldset legend={t('kundli.chartSettings')}>
            <Select
              label={t('kundli.style')}
              value={value.style}
              options={[
                { value: 'north', label: t('kundli.north') },
                { value: 'south', label: t('kundli.south') }
              ]}
              onChange={(style) => onChange({ ...value, style: style as ChartStyle })}
            />
            {value.style === 'north' ? (
              <Select
                label={t('kundli.lagna')}
                value={String(value.chart.lagna ?? 0)}
                options={labels.sign.map((sign, index) => ({ value: String(index), label: sign }))}
                onChange={(lagna) => onChange({ ...value, chart: { ...value.chart, lagna: Number(lagna) } })}
              />
            ) : null}
          </Fieldset>
          {mode === 'manual' ? <HouseListEditor value={value} locale={locale} onChange={onChange} /> : null}
          {previewData ? (
            <>
              {value.flags?.length ? (
                <aside className="note" aria-label={t('kundli.flagsTitle')}>
                  <strong>{t('kundli.flagsTitle')}</strong>
                  <ul style={{ margin: '6px 0 0', paddingInlineStart: 20 }}>
                    {value.flags.map((flag) => <li key={flag}>{t(`kundli.flags.${flag}` as never)}</li>)}
                  </ul>
                </aside>
              ) : null}
              <div style={{ justifySelf: 'center', width: '100%', maxWidth: 420 }}>
                <ScaledSheet width={420} responsive shadow watermark={tc('previewStamp')}>
                  <TemplateSheet data={previewData} pageSpec={{ kind: 'kundli', chartKind: 'd1' }} instanceId="editor-kundli" />
                </ScaledSheet>
              </div>
            </>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
