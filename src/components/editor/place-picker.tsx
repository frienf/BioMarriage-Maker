'use client';

import { useId, useState } from 'react';
import { KUNDLI_PLACES, searchPlaces, type KundliPlace } from '@/lib/kundli/client/places';

export function PlacePicker({
  value,
  onChange,
  label,
  hint,
  noMatches
}: {
  value?: KundliPlace;
  onChange: (place: KundliPlace) => void;
  label: string;
  hint: string;
  noMatches: string;
}) {
  const id = useId();
  const [query, setQuery] = useState(value?.name ?? '');
  const results = searchPlaces(KUNDLI_PLACES, query);

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="search"
        value={query}
        autoComplete="off"
        aria-describedby={`${id}-hint`}
        onChange={(event) => setQuery(event.target.value)}
      />
      <span id={`${id}-hint`} className="hint">{hint}</span>
      <div aria-live="polite" style={{ display: 'grid', gap: 6, marginTop: 6 }}>
        {results.map((place) => (
          <button
            key={place.id}
            type="button"
            className="btn btn-outline"
            style={{ justifyContent: 'flex-start', minHeight: 44 }}
            onClick={() => {
              setQuery(place.name);
              onChange(place);
            }}
          >
            {place.name}
          </button>
        ))}
        {!results.length ? <span className="small muted">{noMatches}</span> : null}
      </div>
    </div>
  );
}
