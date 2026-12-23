// SVG path data for the shapes that change on every frame.

export interface Box { left: number; top: number; right: number; bottom: number }

export const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const path = (strings: TemplateStringsArray, ...values: number[]) =>
  strings.reduce((data, part, index) => data + values[index - 1].toFixed(2) + part);

/** A rounded rectangle whose sides curve outwards by `bulge` (inwards when negative). */
export function sheetPath({ left, top, right, bottom }: Box, bulge: Box) {
  const width = right - left, height = bottom - top;
  if (width < 1 || height < 1) return "";
  const radius = Math.min(4.4, width / 2, height / 2);
  // Bézier handles sit 30% and 70% along each side; 4/3 makes the curve itself reach the full bulge.
  const x1 = left + radius + (width - 2 * radius) * 0.3, x2 = left + radius + (width - 2 * radius) * 0.7;
  const y1 = top + radius + (height - 2 * radius) * 0.3, y2 = top + radius + (height - 2 * radius) * 0.7;
  const outTop = top - bulge.top * 4 / 3, outBottom = bottom + bulge.bottom * 4 / 3;
  const outLeft = left - bulge.left * 4 / 3, outRight = right + bulge.right * 4 / 3;
  return path`M${left + radius} ${top}`
    + path`C${x1} ${outTop} ${x2} ${outTop} ${right - radius} ${top}Q${right} ${top} ${right} ${top + radius}`
    + path`C${outRight} ${y1} ${outRight} ${y2} ${right} ${bottom - radius}Q${right} ${bottom} ${right - radius} ${bottom}`
    + path`C${x2} ${outBottom} ${x1} ${outBottom} ${left + radius} ${bottom}Q${left} ${bottom} ${left} ${bottom - radius}`
    + path`C${outLeft} ${y2} ${outLeft} ${y1} ${left} ${top + radius}Q${left} ${top} ${left + radius} ${top}Z`;
}

/** The outline of the eye, from open (0) to closed (1), where both lids meet on one curve. */
export function lidsPath(closed: number) {
  const amount = Math.max(0, closed);
  const upper = -37 + 63 * amount, lower = Math.max(upper, 37 - 11 * amount);
  return path`M-33 0Q0 ${upper} 33 0Q0 ${lower} -33 0Z`;
}

/** Three lashes that grow during the second half of closing. */
export function lashesPath(closed: number) {
  const amount = (closed - 0.5) * 2;
  if (amount < 0.05) return "";
  return path`M0 13V${13 + 13 * amount}`
    + path`M-18 9L${-18 - 7 * amount} ${9 + 11 * amount}`
    + path`M18 9L${18 + 7 * amount} ${9 + 11 * amount}`;
}

/** The settings button's two dots (0) become an arrow that points up (1). The lower dot stretches into its shaft. */
export function shaftPath(turned: number) {
  return path`M0 ${5 + 2 * turned}V${5 - 12 * turned}`;
}

/** The upper dot opens into the arrow's head, a little after the shaft reaches it. */
export function headPath(turned: number) {
  const open = turned * Math.abs(turned);
  const tip = -5 - 2 * open, end = -5 + 4 * open;
  return path`M${-6 * open} ${end}L0 ${tip}L${6 * open} ${end}`;
}
