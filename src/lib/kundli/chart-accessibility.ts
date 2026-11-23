import type { KundliLabels } from './labels.ts';
import type { ChartViewModel } from './charts/types.ts';

export function chartAriaLabel(model: ChartViewModel, labels: KundliLabels): string {
  const title = labels.ui.chartTitles[model.kind];
  if (model.grahas === null) return `${title}: ${labels.ui.chartUnavailable}`;
  const lagna = model.referenceLagna === null
    ? labels.ui.noLagnaNote
    : `${labels.ui.lagna} ${labels.sign[model.referenceLagna]}`;
  return `${title}: ${lagna}; ${Object.entries(model.grahas)
    .map(([graha, position]) => `${labels.graha[graha as keyof typeof labels.graha].name} ${labels.sign[position.sign]}`)
    .join(', ')}`;
}
