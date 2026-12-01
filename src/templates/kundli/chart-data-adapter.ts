import { GRAHAS, type Graha } from '../../lib/kundli/types.ts';
import { CHART_KINDS, type ChartKind, type ChartViewModel } from '../../lib/kundli/charts/types.ts';
import type { KundliLabels } from '../../lib/kundli/labels.ts';
import { grahasByCell, houseOfSign, signOfHouse } from './geometry.ts';

export type ChartDiagnosticCode = 'invalid-chart-id' | 'chart-kind-mismatch' | 'missing-grahas' | 'missing-lagna';
export type ChartDiagnostic = Readonly<{ code: ChartDiagnosticCode; message: string }>;

export type ChartPlanetRenderData = Readonly<{
  graha: Graha;
  name: string;
  abbr: string;
  sign: number;
  signLabel: string;
  house: number | null;
  degree?: number;
  nakshatra?: number;
  pada?: 1 | 2 | 3 | 4;
  retrograde: boolean;
}>;

export type ChartCellRenderData = Readonly<{
  house: number;
  sign: number | null;
  signLabel: string | null;
  grahas: readonly Graha[];
}>;

export type ChartRenderData = Readonly<{
  chartId: ChartKind | string;
  status: 'available' | 'unavailable';
  lagna: Readonly<{ sign: number; label: string }> | null;
  cells: readonly ChartCellRenderData[];
  planets: readonly ChartPlanetRenderData[];
  diagnostics: readonly ChartDiagnostic[];
}>;

const freeze = <T>(value: T): Readonly<T> => Object.freeze(value);

export function adaptChartData(
  model: ChartViewModel,
  labels: KundliLabels,
  chartId: ChartKind | string
): ChartRenderData {
  const validId = (CHART_KINDS as readonly string[]).includes(chartId);
  const diagnostics: ChartDiagnostic[] = [];
  const kindMismatch = validId && model.kind !== chartId;
  if (!validId) diagnostics.push({ code: 'invalid-chart-id', message: labels.ui.chartUnavailable });
  if (kindMismatch) diagnostics.push({ code: 'chart-kind-mismatch', message: labels.ui.chartUnavailable });
  if (model.grahas === null) diagnostics.push({ code: 'missing-grahas', message: labels.ui.chartUnavailable });
  if (model.referenceLagna === null && model.grahas !== null) {
    diagnostics.push({ code: 'missing-lagna', message: labels.ui.noLagnaNote });
  }

  const lagna = model.referenceLagna === null ? null : freeze({
    sign: model.referenceLagna,
    label: labels.sign[model.referenceLagna] ?? ''
  });
  const usable = validId && !kindMismatch;
  const grahasByHouse = usable && model.grahas !== null ? grahasByCell(model, 'north') : new Map<number, Graha[]>();
  const cells = Array.from({ length: 12 }, (_, index) => {
    const house = index + 1;
    const sign = model.referenceLagna === null ? null : signOfHouse(house, model.referenceLagna);
    return freeze({
      house,
      sign,
      signLabel: sign === null ? null : labels.sign[sign] ?? '',
      grahas: freeze([...(grahasByHouse.get(house) ?? [])])
    });
  });
  const planets = model.grahas === null || !usable ? [] : GRAHAS.map((graha) => {
    const position = model.grahas![graha];
    return freeze({
      graha,
      name: labels.graha[graha].name,
      abbr: labels.graha[graha].abbr,
      sign: position.sign,
      signLabel: labels.sign[position.sign] ?? '',
      house: model.referenceLagna === null ? null : houseOfSign(position.sign, model.referenceLagna),
      ...(position.deg === undefined ? {} : { degree: position.deg }),
      ...(position.nakshatra === undefined ? {} : { nakshatra: position.nakshatra }),
      ...(position.pada === undefined ? {} : { pada: position.pada }),
      retrograde: position.retro === true
    });
  });

  return freeze({
    chartId,
    status: diagnostics.length === 0 && model.status === 'available' ? 'available' : 'unavailable',
    lagna,
    cells: freeze(cells),
    planets: freeze(planets),
    diagnostics: freeze(diagnostics.map(freeze))
  });
}
