import type { Biodata } from '../lib/biodata.ts';
import { REFERENCE_CHART_KINDS, type ChartKind } from '../lib/kundli/charts/types.ts';
import type { TemplateDef } from './catalog.ts';

export const KUNDLI_ADDON_PAISE = 2900;

export type PageSpec =
  | { kind: 'biodata'; index: number }
  | { kind: 'kundli'; chartKind: ChartKind };

export function documentPlan(def: TemplateDef, data: Biodata): PageSpec[] {
  const pages: PageSpec[] = Array.from({ length: def.pages }, (_, index) => ({
    kind: 'biodata' as const,
    index
  }));
  if (data.kundli !== undefined) {
    pages.push(...REFERENCE_CHART_KINDS.map((chartKind) => ({ kind: 'kundli' as const, chartKind })));
  }
  return pages;
}

export function priceFor(def: TemplateDef, data: Biodata): number {
  return def.pricePaise + (data.kundli === undefined ? 0 : KUNDLI_ADDON_PAISE);
}
