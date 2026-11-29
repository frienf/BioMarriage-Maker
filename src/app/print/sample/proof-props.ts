import { CHART_FIXTURES, DASHA_FIXTURE } from '../../../lib/kundli/charts/fixtures.ts';
import type { ChartKind } from '../../../lib/kundli/charts/types.ts';
import type { KundliFixtureProps } from '../../../lib/kundli/render-props.ts';

export type ChartProofProps = KundliFixtureProps & { frameSrc?: string };

export function chartProofProps(chartKind: ChartKind, frameSrc?: string): ChartProofProps {
  const frameProps = frameSrc === undefined ? {} : { frameSrc };
  switch (chartKind) {
    case 'd2':
    case 'd3':
    case 'd4':
    case 'd7':
    case 'd9':
    case 'd10':
    case 'd12':
    case 'd16':
    case 'd20':
    case 'd24':
    case 'd27':
    case 'd30':
    case 'd40':
    case 'd45':
    case 'd60':
      return { ...frameProps, chartFixture: CHART_FIXTURES[chartKind].chart, fixture: true };
    case 'dasha':
      return { ...frameProps, dashaFixture: DASHA_FIXTURE.dasha, fixture: true };
    default:
      return frameProps;
  }
}
