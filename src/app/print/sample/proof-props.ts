import { CHART_FIXTURES, DASHA_FIXTURE } from '../../../lib/kundli/charts/fixtures.ts';
import type { ChartFixture, ChartKind } from '../../../lib/kundli/charts/types.ts';
import type { DashaPeriod } from '../../../lib/kundli/types.ts';

export type ChartProofProps = {
  chartFixture?: ChartFixture;
  dashaFixture?: DashaPeriod[];
  fixtureLabel?: string;
  frameSrc?: string;
};

export function chartProofProps(chartKind: ChartKind, frameSrc?: string): ChartProofProps {
  const frameProps = frameSrc === undefined ? {} : { frameSrc };
  switch (chartKind) {
    case 'd2':
    case 'd3':
    case 'd4':
    case 'd7':
    case 'd9':
    case 'd10':
      return { ...frameProps, chartFixture: CHART_FIXTURES[chartKind].chart, fixtureLabel: 'Development fixture' };
    case 'dasha':
      return { ...frameProps, dashaFixture: DASHA_FIXTURE.dasha, fixtureLabel: 'Development fixture' };
    default:
      return frameProps;
  }
}
