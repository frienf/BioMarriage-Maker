import { grahasByCell, layoutLabels, SOUTH_CELLS } from './geometry.ts';
import { chartAriaLabel } from '../../lib/kundli/chart-accessibility.ts';
import type { ChartProps } from './north-chart.tsx';
import { digits } from '../rows.ts';

const points = (cell: (typeof SOUTH_CELLS)[number]) => cell.poly.map(([x, y]) => `${x},${y}`).join(' ');

export function SouthChart({ model, labels, theme, locale }: ChartProps) {
  const byCell = grahasByCell(model, 'south');

  return (
    <svg role="img" aria-label={chartAriaLabel(model, labels)} viewBox="0 0 400 400" width="440" height="440">
      {SOUTH_CELLS.map((cell) => {
        const names = (byCell.get(cell.id) ?? []).map((graha) => {
          const position = model.grahas?.[graha];
          const abbr = labels.graha[graha].abbr;
          return position?.retro && graha !== 'rahu' && graha !== 'ketu' ? `(${abbr})` : abbr;
        });
        if (model.referenceLagna === cell.id) names.unshift(labels.ascAbbr);
        const packed = layoutLabels(names, cell.box);
        return (
          <g key={cell.id} data-cell data-box={`${cell.box.x},${cell.box.y},${cell.box.w},${cell.box.h}`}>
            <polygon points={points(cell)} fill={theme.paper} stroke={theme.rule} strokeWidth="1.25" />
            <text x={cell.signAt[0]} y={cell.signAt[1]} fontFamily={theme.body} fontSize="10" fill={theme.ink}>
              {digits(cell.id + 1, locale === 'en' ? 'latin' : 'devanagari')}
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
