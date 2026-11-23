import type { DocLocale } from '../../lib/biodata.ts';
import type { KundliLabels } from '../../lib/kundli/labels.ts';
import type { Graha } from '../../lib/kundli/types.ts';
import type { ChartViewModel } from '../../lib/kundli/charts/types.ts';
import { GRAHAS } from '../../lib/kundli/types.ts';
import { houseOfSign, tableColumns } from './geometry.ts';
import type { PageTheme } from './page-theme.ts';
import { digits } from '../rows.ts';

function degree(value: number, locale: DocLocale): string {
  const whole = Math.floor(value);
  const minutes = Math.round((value - whole) * 60);
  if (minutes === 60) return `${digits(whole + 1, locale === 'en' ? 'latin' : 'devanagari')}°00′`;
  return `${digits(whole, locale === 'en' ? 'latin' : 'devanagari')}°${digits(String(minutes).padStart(2, '0'), locale === 'en' ? 'latin' : 'devanagari')}′`;
}

type PlanetTableProps = { model: ChartViewModel; labels: KundliLabels; theme: PageTheme; locale: DocLocale };

function unavailableText(locale: DocLocale): string {
  return locale === 'en' ? 'This chart is not calculated yet.' : locale === 'hi' ? 'यह कुंडली अभी गणना नहीं की गई है।' : 'ही कुंडली अजून मोजली गेलेली नाही.';
}

export function PlanetTable({ model, labels, theme, locale }: PlanetTableProps) {
  if (model.grahas === null) return <p data-chart-unavailable>{unavailableText(locale)}</p>;
  const grahas = model.grahas;
  const columns = tableColumns(grahas);
  const headings = {
    graha: labels.ui.grahaCol,
    sign: labels.ui.signCol,
    house: locale === 'en' ? 'House' : 'भाव',
    degree: labels.ui.degreeCol,
    nakshatra: labels.ui.nakshatraCol,
    retro: labels.ui.retroCol
  };
  const parts = [GRAHAS.slice(0, 5), GRAHAS.slice(5)] as readonly Graha[][];
  return (
    <div data-planet-table className="kundli-planet-table" style={{ color: theme.ink, fontFamily: theme.body, fontSize: 13 }}>
      <style>{'.kundli-planet-table{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;min-width:0;width:100%;overflow:hidden}.kundli-planet-table table{width:100%;min-width:0;table-layout:fixed;border-collapse:collapse}.kundli-planet-table th,.kundli-planet-table td{min-width:0;padding:2px 4px!important;font-size:12px;line-height:1.1;overflow-wrap:anywhere;word-break:break-word;vertical-align:top}@media(max-width:640px){.kundli-planet-table{grid-template-columns:1fr}}@media print{.kundli-planet-table{grid-template-columns:repeat(2,minmax(0,1fr))}}'}</style>
      {parts.map((part, index) => (
        <table key={index} aria-label={`${labels.ui.title} ${index + 1}`}>
          <thead><tr>{columns.map((column) => <th key={column} scope="col" style={{ textAlign: 'left', borderBottom: `1px solid ${theme.rule}`, padding: '4px 6px' }}>{headings[column]}</th>)}</tr></thead>
          <tbody>{part.map((graha) => {
            const position = grahas[graha];
            const house = model.referenceLagna === null ? '' : digits(houseOfSign(position.sign, model.referenceLagna), locale === 'en' ? 'latin' : 'devanagari');
            return <tr key={graha}>
              <td style={{ padding: '4px 6px', height: 20 }}>{labels.graha[graha].name}</td>
              <td style={{ padding: '4px 6px' }}>{labels.sign[position.sign]}</td>
              <td style={{ padding: '4px 6px' }}>{house}</td>
              {columns.includes('degree') && <td style={{ padding: '4px 6px' }}>{position.deg === undefined ? '' : degree(position.deg, locale)}</td>}
              {columns.includes('nakshatra') && <td style={{ padding: '4px 6px' }}>{position.nakshatra === undefined ? '' : `${labels.nakshatra[position.nakshatra]}${position.pada === undefined ? '' : ` (${digits(position.pada, locale === 'en' ? 'latin' : 'devanagari')})`}`}</td>}
              {columns.includes('retro') && <td style={{ padding: '4px 6px' }}>{position.retro ? '✓' : ''}</td>}
            </tr>;
          })}</tbody>
        </table>
      ))}
    </div>
  );
}
