'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import type { Biodata } from '@/lib/biodata';
import { toComputedKundli } from '@/lib/kundli/client/chart';
import { KUNDLI_PLACES, type KundliPlace } from '@/lib/kundli/client/places';
import { loadPlanAEngine } from '@/lib/kundli/client/load-engine';
import type { CalculationSettings, NormalizedBirth } from '@/lib/kundli/engine/contract';
import { localToUtc } from '@/lib/kundli/engine/ts/tz';
import type { Kundli } from '@/lib/kundli/types';
import { DIVISIONAL_CHART_KINDS } from '@/lib/kundli/charts/types';
import { PlacePicker } from './place-picker';

const SETTINGS: CalculationSettings = {
  ayanamsa: 'lahiri',
  houseSystem: 'whole-sign',
  nodeConvention: 'mean',
  topocentric: false,
  rulesetVersion: 'kundli-rules-1'
};

export function KundliCalculate({
  data,
  value,
  onChange,
  onManual
}: {
  data: Biodata;
  value: Kundli | undefined;
  onChange: (next: Kundli) => void;
  onManual: () => void;
}) {
  const t = useTranslations('editor');
  const initialPlace = useMemo(
    () => KUNDLI_PLACES.find((place) => place.name === value?.birth?.place.name),
    [value?.birth?.place.name]
  );
  const [place, setPlace] = useState<KundliPlace | undefined>(initialPlace);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function calculate() {
    setError('');
    if (!data.dob || !data.tob || !place) {
      setError(t('kundli.missingBirthDetails'));
      return;
    }

    setBusy(true);
    try {
      const converted = localToUtc(data.dob, data.tob, place.zone);
      const birth: NormalizedBirth = {
        localDate: data.dob,
        localTime: data.tob,
        utcInstant: converted.utcInstant,
        utcOffsetMinutes: converted.offsetMinutes,
        latE4: Math.round(place.lat * 1e4),
        lonE4: Math.round(place.lon * 1e4),
        precision: { kind: 'exact' }
      };
      const engine = await loadPlanAEngine();
      const bundle = await engine.calculate(birth, SETTINGS, {
        want: ['d1', ...DIVISIONAL_CHART_KINDS],
        signal: new AbortController().signal,
        correlationId: 'kundli-editor'
      });
      onChange(toComputedKundli(bundle, engine.version, {
        date: data.dob,
        time: data.tob,
        zone: place.zone,
        place: { name: place.name, lat: place.lat, lon: place.lon }
      }, value?.style ?? 'north'));
    } catch {
      setError(t('kundli.calculationError'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <p className="small muted">{t('kundli.calculateIntro')}</p>
      <PlacePicker
        value={place}
        onChange={(next) => {
          setPlace(next);
          setError('');
        }}
        label={t('kundli.place')}
        hint={t('kundli.placeHint')}
        noMatches={t('kundli.noMatches')}
      />
      <div aria-live="polite" className="small">
        {place ? t('kundli.selectedPlace', { place: place.name, zone: place.zone }) : null}
      </div>
      <div aria-live="polite" role={error ? 'alert' : undefined} className={error ? 'error' : 'small muted'}>
        {error || (data.tob ? t('kundli.readyToCalculate') : t('kundli.timeRequired'))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <button type="button" className="btn btn-primary" onClick={() => void calculate()} disabled={busy}>
          {busy ? t('kundli.calculating') : t('kundli.calculateButton')}
        </button>
        <button type="button" className="btn btn-outline" onClick={onManual}>
          {t('kundli.manual')}
        </button>
      </div>
    </div>
  );
}
