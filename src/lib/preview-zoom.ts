export function clampZoom(value: number) {
  return Math.max(1, Math.min(3, value));
}

export function zoomScroll(scroll: number, focal: number, from: number, to: number) {
  return to === 1 ? 0 : (scroll + focal) * to / from - focal;
}
