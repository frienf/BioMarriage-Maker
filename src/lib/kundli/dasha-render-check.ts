export type DashaSubPeriodVisibility = {
  text: string;
  label: string;
  display: string;
  visibility: string;
  effectiveOpacity: number;
  hiddenAncestor: boolean;
  clipped: boolean;
  width: number;
  height: number;
};

export function isVisibleLocalizedSubPeriod(result: DashaSubPeriodVisibility): boolean {
  return result.text.trim().includes(result.label) &&
    result.display !== 'none' &&
    result.visibility !== 'hidden' &&
    result.effectiveOpacity > 0 &&
    !result.hiddenAncestor &&
    !result.clipped &&
    result.width > 0 &&
    result.height > 0;
}
