import type { ChartValue } from "./chartModel";

export type Frame = { left: number; right: number; top: number; bottom: number; width: number; height: number };

/** A scale from zero (or the lowest value when it is under zero) to a round top above the highest. */
export const niceTop = (max: number): number => {
  if (max <= 0) return 1;
  const step = 10 ** Math.floor(Math.log10(max));
  const units = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  for (const u of units) if (u * step >= max) return u * step;
  return 10 * step;
};

const STEPS = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];

/** The smallest round step at or above `raw`; a count's step is a whole number. */
const roundStep = (raw: number, whole: boolean): number => {
  const at = whole ? Math.max(raw, 1) : raw;
  const power = 10 ** Math.floor(Math.log10(at));
  for (const u of STEPS) {
    const step = u * power;
    if (step >= at && (!whole || Number.isInteger(step))) return step;
  }
  return 10 * power;
};

/**
 * Three ticks fitted to the values — a round floor under the lowest, a round top over the highest — so a line that
 * moves between 130 and 190 is not flattened against a zero far below it. Counts get whole-number ticks only: there
 * is no half a person.
 */
export const fittedTicks = (values: number[], whole: boolean): [number, number, number] => {
  if (values.length === 0) return whole ? [0, 1, 2] : [0, 0.5, 1];
  let min = Math.min(...values);
  const max = Math.max(...values);
  if (min === max) min = max > 0 ? 0 : max - 1;
  let step = roundStep((max - min) / 2, whole);
  for (let guard = 0; guard < 20; guard++) {
    const bottom = Math.floor(min / step) * step;
    if (bottom + 2 * step >= max) return [bottom, bottom + step, bottom + 2 * step];
    step = roundStep(step * 1.01, whole);
  }
  return [min, (min + max) / 2, max];
};

export const xOf = (frame: Frame, count: number) => (i: number) =>
  count <= 1 ? frame.left + (frame.width - frame.left - frame.right) / 2 : frame.left + (i / (count - 1)) * (frame.width - frame.left - frame.right);

export const yOf = (frame: Frame, top: number, bottom = 0) => (v: number) =>
  frame.top + (1 - (v - bottom) / Math.max(top - bottom, 1e-9)) * (frame.height - frame.top - frame.bottom);

/** The line through the points that have a value; a missing step breaks it. */
export const linePath = (values: ChartValue[], x: (i: number) => number, y: (v: number) => number): string => {
  let d = "";
  let drawing = false;
  values.forEach((v, i) => {
    if (v.value === null) {
      drawing = false;
      return;
    }
    d += `${drawing ? " L" : "M"} ${x(i)} ${y(v.value)}`;
    drawing = true;
  });
  return d.trim();
};

/** The soft fill under a line, closed down to the baseline. */
export const areaPath = (values: ChartValue[], x: (i: number) => number, y: (v: number) => number, base: number): string => {
  const points = values.map((v, i) => ({ v, i })).filter((p) => p.v.value !== null);
  if (points.length < 2) return "";
  const top = points.map((p, k) => `${k === 0 ? "M" : "L"} ${x(p.i)} ${y(p.v.value as number)}`).join(" ");
  return `${top} L ${x(points[points.length - 1].i)} ${base} L ${x(points[0].i)} ${base} Z`;
};

/** The step under the pointer. */
export const nearestIndex = (px: number, count: number, x: (i: number) => number): number => {
  let best = 0;
  for (let i = 1; i < count; i++) if (Math.abs(x(i) - px) < Math.abs(x(best) - px)) best = i;
  return best;
};

/** Which axis labels fit: every n-th, the first and the last always. */
export const labelStride = (count: number, width: number, labelWidth: number): number =>
  Math.max(1, Math.ceil((count * labelWidth) / Math.max(width, 1)));
