import { FRAME } from '../devotional-frame.ts';

export const A4_HEIGHT = 1123;
export const REFERENCE_CHART_SIZE = 440;
const DEVOTIONAL_INVOCATION_HEIGHT = 23;
const DEVOTIONAL_GAP = 6;
const DEVOTIONAL_BOTTOM = 32;
const COMPACT_HEADER_HEIGHT = 100;
const COMPACT_DETAIL_HEIGHT = 170;
const FOOTER_HEIGHT = 32;
const COMPACT_SAFETY_GAP = 12;

type FrameKind = 'plain' | 'rule' | 'devotional' | 'artwork';

export type ChartFrame = {
  kind: FrameKind;
  padding: string;
};

export type ChartPageLayout = {
  chartSize: number;
  dashaHeight: number;
  compact: boolean;
  availableHeight: number;
  requiredHeight: number;
  overflow: number;
};

export function parsePagePadding(value: string): { top: number; right: number; bottom: number; left: number } {
  const parts = value.split(/\s+/).map((part) => Number.parseFloat(part) || 0);
  const top = parts[0] ?? 0;
  const right = parts[1] ?? top;
  const bottom = parts[2] ?? top;
  const left = parts[3] ?? right;
  return { top, right, bottom, left };
}

export function chartPageLayout(frame: ChartFrame, bodyHeight?: number, detailHeight?: number): ChartPageLayout {
  const padding = parsePagePadding(frame.padding);
  const compact = frame.kind === 'artwork' || frame.kind === 'devotional';
  const availableHeight = frame.kind === 'devotional'
    ? A4_HEIGHT - FRAME.figure.top - FRAME.figure.h - DEVOTIONAL_INVOCATION_HEIGHT - DEVOTIONAL_GAP - DEVOTIONAL_BOTTOM
    : A4_HEIGHT - padding.top - padding.bottom;
  const headerHeight = compact ? COMPACT_HEADER_HEIGHT : 90;
  const defaultDetailHeight = compact ? COMPACT_DETAIL_HEIGHT : 250;
  const footerHeight = FOOTER_HEIGHT;
  const compactBodyHeight = availableHeight - headerHeight - defaultDetailHeight - footerHeight - COMPACT_SAFETY_GAP;
  const chartSize = compact
    ? Math.min(400, Math.max(240, compactBodyHeight))
    : REFERENCE_CHART_SIZE;
  const requiredHeight = headerHeight + (bodyHeight ?? chartSize) + (detailHeight ?? defaultDetailHeight) + footerHeight;
  return {
    chartSize,
    dashaHeight: compact ? Math.min(360, Math.max(220, compactBodyHeight)) : 450,
    compact,
    availableHeight,
    requiredHeight,
    overflow: requiredHeight - availableHeight
  };
}
