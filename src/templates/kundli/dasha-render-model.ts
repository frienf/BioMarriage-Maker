import type { DashaTimelineViewModel } from '../../lib/kundli/dasha.ts';
import type { KundliLabels } from '../../lib/kundli/labels.ts';
import type { DashaPeriod } from '../../lib/kundli/types.ts';
import type { KundliLayoutManifest, FrameBounds } from './layout-manifest.ts';

export type DashaRenderBlock = {
  period: DashaPeriod;
  x: number;
  y: number;
  width: number;
  height: number;
  labelX: number;
  labelY: number;
  current: boolean;
};

export type DashaRenderModel = {
  status: 'available' | 'unavailable';
  periods: DashaPeriod[];
  currentPeriod: DashaPeriod | null;
  currentSubPeriod: DashaTimelineViewModel['currentSubPeriod'];
  lineHeight: number;
  timeline: { x: number; y: number; width: number; height: number };
  blocks: DashaRenderBlock[];
  ticks: { position: number; x: number; date: string }[];
  table: { x: number; y: number; width: number; height: number; gap: number };
  headers: { id: string; label: string; widthRatio: number }[];
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const measuredOr = (bounds: FrameBounds | undefined, fallback: FrameBounds): { measured: true; x: number; y: number; width: number; height: number } =>
  (bounds?.measured ? bounds : fallback) as { measured: true; x: number; y: number; width: number; height: number };

export function buildDashaRenderModel(
  viewModel: DashaTimelineViewModel,
  layout: KundliLayoutManifest,
  labels: KundliLabels
): DashaRenderModel {
  const timelineConfig = layout.dashaTimeline;
  const fallback = { measured: true, x: 0, y: 0, width: 1, height: 1 } as const;
  if (viewModel.status === 'unavailable' || !timelineConfig) {
    return {
      status: 'unavailable', periods: [], currentPeriod: null, currentSubPeriod: null,
      lineHeight: layout.typography?.lineHeight ?? 1.15,
      timeline: { x: 0, y: 0, width: 0, height: 0 }, blocks: [], ticks: [],
      table: { x: 0, y: 0, width: 0, height: 0, gap: 0 }, headers: []
    };
  }

  const { viewBox } = layout;
  const timelineBounds = measuredOr(timelineConfig.bounds, fallback);
  const tableBounds = measuredOr(timelineConfig.tableBounds, timelineBounds);
  const timeline = {
    x: timelineBounds.x * viewBox.width, y: timelineBounds.y * viewBox.height,
    width: timelineBounds.width * viewBox.width, height: timelineBounds.height * viewBox.height
  };
  const table = {
    x: tableBounds.x * viewBox.width, y: tableBounds.y * viewBox.height,
    width: tableBounds.width * viewBox.width, height: tableBounds.height * viewBox.height,
    gap: Math.max(0, tableBounds.y - (timelineBounds.y + timelineBounds.height)) * viewBox.height
  };
  const durations = viewModel.periods.map((period) =>
    Math.max(0, Date.parse(period.end) - Date.parse(period.start)));
  const total = durations.reduce((sum, value) => sum + value, 0);
  let cursor = timeline.x;
  const blocks = viewModel.periods.map((period, index) => {
    const measuredBlock = measuredOr(timelineConfig.blocks[index]?.bounds, timelineBounds);
    const blockY = measuredBlock.y * viewBox.height;
    const blockHeight = clamp(measuredBlock.height * viewBox.height, 0, timeline.y + timeline.height - blockY);
    const remaining = timeline.x + timeline.width - cursor;
    const proportionalWidth = total > 0
      ? timeline.width * durations[index] / total
      : timeline.width / viewModel.periods.length;
    const width = index === viewModel.periods.length - 1
      ? Math.max(0, remaining)
      : clamp(proportionalWidth, 0, remaining);
    const anchor = measuredOr(timelineConfig.blocks[index]?.labelAnchor, measuredBlock);
    const labelY = clamp(anchor.y * viewBox.height + anchor.height * viewBox.height / 2,
      blockY + 22, blockY + blockHeight - 12);
    const labelX = cursor + clamp(
      (anchor.x + anchor.width / 2) * viewBox.width - cursor, 0, width);
    const result = { period, x: cursor, y: blockY, width, height: blockHeight,
      labelX, labelY, current: period === viewModel.currentPeriod };
    cursor += width;
    return result;
  });

  const start = Date.parse(viewModel.periods[0].start);
  const ticks = (timelineConfig.tickPositions ?? []).map((position) => {
    const tick = clamp(position, 0, 1);
    const date = new Date(start + total * tick).toISOString().slice(0, 10);
    return { position, x: timeline.x + tick * timeline.width, date };
  });
  const columns = layout.tableColumns ?? [];
  const headers = [
    ['period', labels.ui.grahaCol],
    ['start', labels.ui.datesCol],
    ['end', labels.ui.datesCol],
    ['duration', labels.ui.durationCol]
  ].map(([id, label], index) => ({
    id, label, widthRatio: columns[index]?.widthRatio ?? 0.25
  }));
  return {
    status: 'available', periods: viewModel.periods, currentPeriod: viewModel.currentPeriod,
    currentSubPeriod: viewModel.currentSubPeriod,
    lineHeight: layout.typography?.lineHeight ?? 1.15, timeline, blocks, ticks, table, headers
  };
}
