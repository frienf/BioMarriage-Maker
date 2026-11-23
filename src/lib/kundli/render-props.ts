import type { DashaPeriod } from './types.ts';
import type { ChartFixture } from './charts/types.ts';

export type KundliFixtureProps =
  | {
      fixture?: false;
      chartFixture?: never;
      dashaFixture?: never;
    }
  | {
      fixture: true;
      chartFixture?: ChartFixture;
      dashaFixture?: readonly DashaPeriod[];
    };

export function hasFixtureData(props: {
  chartFixture?: unknown;
  dashaFixture?: unknown;
  fixture?: boolean;
}): boolean {
  return props.fixture === true || props.chartFixture !== undefined || props.dashaFixture !== undefined;
}
