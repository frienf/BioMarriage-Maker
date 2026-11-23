export type DashaSubPeriodVisibility = {
  renderedText: string;
  label: string;
  display: string;
  visibility: string;
  effectiveOpacity: number;
  hiddenAncestor: boolean;
  hiddenDescendant: boolean;
  clipped: boolean;
  width: number;
  height: number;
  containedInTimeline: boolean;
  containedInBody: boolean;
  containedInSheet: boolean;
};

export function isVisibleLocalizedSubPeriod(result: DashaSubPeriodVisibility): boolean {
  return result.renderedText.trim().includes(result.label) &&
    result.display !== 'none' &&
    result.visibility !== 'hidden' &&
    result.effectiveOpacity > 0 &&
    !result.hiddenAncestor &&
    !result.hiddenDescendant &&
    !result.clipped &&
    result.width > 0 &&
    result.height > 0 &&
    result.containedInTimeline &&
    result.containedInBody &&
    result.containedInSheet;
}
