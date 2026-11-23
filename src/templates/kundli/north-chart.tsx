import type { KundliLabels } from '../../lib/kundli/labels.ts';
import type { ChartViewModel } from '../../lib/kundli/charts/types.ts';
import { grahasByCell, layoutLabels, NORTH_CELLS, signOfHouse } from './geometry.ts';
import type { PageTheme } from './page-theme.ts';
import type { DocLocale } from '../../lib/biodata.ts';
import { digits } from '../rows.ts';

export type ChartProps = { model: ChartViewModel; labels: KundliLabels; theme: PageTheme; locale: DocLocale };

const points = (cell: (typeof NORTH_CELLS)[number]) => cell.poly.map(([x, y]) => `${x},${y}`).join(' ');

function signNumber(value: number, labels: KundliLabels, locale: DocLocale): string {
  return labels.sign[value] ? digits(value + 1, locale === 'en' ? 'latin' : 'devanagari') : '';
}

export function chartAriaLabel(model: ChartViewModel, labels: KundliLabels): string {
  const title = labels.ui.chartTitles[model.kind];
  if (model.grahas === null) return `${title}: ${labels.ui.chartUnavailable}`;
  const lagna = model.referenceLagna === null ? labels.ui.unavailable : labels.sign[model.referenceLagna];
  return `${title}: ${labels.ui.lagna} ${lagna}; ${Object.entries(model.grahas)
    .map(([graha, position]) => `${labels.graha[graha as keyof typeof labels.graha].name} ${labels.sign[position.sign]}`)
    .join(', ')}`;
}

export function NorthChart({ model, labels, theme, locale }: ChartProps) {
  const byCell = grahasByCell(model, 'north');
  const lagna = model.referenceLagna;

  return (
    <svg role="img" aria-label={chartAriaLabel(model, labels)} viewBox="0 0 400 400" width="440" height="440">
      {NORTH_CELLS.map((cell) => {
        const sign = lagna === null ? 0 : signOfHouse(cell.id, lagna);
        const grahas = byCell.get(cell.id) ?? [];
        const names = grahas.map((graha) => {
          const position = model.grahas?.[graha];
          const abbr = labels.graha[graha].abbr;
          return position?.retro && graha !== 'rahu' && graha !== 'ketu' ? `(${abbr})` : abbr;
        });
        if (cell.id === 1 && lagna !== null) names.unshift(labels.ascAbbr);
        const packed = layoutLabels(names, cell.box);
        return (
          <g key={cell.id} data-cell data-box={`${cell.box.x},${cell.box.y},${cell.box.w},${cell.box.h}`}>
            <polygon points={points(cell)} fill={theme.paper} stroke={theme.rule} strokeWidth="1.25" />
            <text x={cell.signAt[0]} y={cell.signAt[1]} textAnchor="middle" fontFamily={theme.body} fontSize="10" fill={theme.ink}>
              {signNumber(sign, labels, locale)}
            </text>
            {packed.lines.map((line) => (
              <text
                key={`${cell.id}-${line.text}`}
                data-label
                x={line.x}
                y={line.y}
                textAnchor="middle"
                fontFamily={theme.body}
                fontSize={packed.fontPx}
                fill={line.text.startsWith(labels.ascAbbr) ? theme.accent : theme.ink}
              >
                {line.text}
              </text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}
