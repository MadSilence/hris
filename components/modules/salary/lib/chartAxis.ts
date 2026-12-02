/**
 * The Salary history's axis (SK01, SK16; SPEC § 15): from the person's own lowest and highest salary **with room**,
 * never from zero, in 3–5 round steps — 1, 2, 2.5 or 5 × 10ⁿ. €3,300…€4,200 reads €3k · €3.5k · €4k · €4.5k.
 */
export type Axis = { min: number; max: number; step: number; ticks: number[] };

const NICE = [1, 2, 2.5, 5];

/** The round steps from the smallest up, for a span this size. */
const candidates = (span: number): number[] => {
  const base = 10 ** Math.floor(Math.log10(span / 5));
  const out: number[] = [];
  for (let scale = base / 10; scale <= base * 100; scale *= 10) for (const n of NICE) out.push(n * scale);
  return out;
};

export const salaryAxis = (values: number[]): Axis => {
  const finite = values.filter((v) => Number.isFinite(v));
  if (finite.length === 0) return { min: 0, max: 1, step: 1, ticks: [0, 1] };
  let lo = Math.min(...finite);
  let hi = Math.max(...finite);
  if (lo === hi) {
    // One salary: a band around it, so the line sits in the middle rather than on an edge.
    const pad = Math.max(Math.abs(lo) * 0.1, 1);
    lo -= pad;
    hi += pad;
  }
  // Room above and below, so the highest step's label and the lowest dot never touch the frame.
  const room = (hi - lo) * 0.08;
  const low = lo - room;
  const high = hi + room;
  for (const step of candidates(high - low)) {
    const min = Math.floor(low / step) * step;
    const max = Math.ceil(high / step) * step;
    const count = Math.round((max - min) / step) + 1;
    if (count <= 5) {
      const from = Math.max(min, low > 0 && min < 0 ? 0 : min);
      const ticks: number[] = [];
      for (let v = from; v <= max + step / 1000; v += step) ticks.push(Number(v.toFixed(6)));
      if (ticks.length >= 3) return { min: ticks[0], max: ticks[ticks.length - 1], step, ticks };
      // Too few: the step below would have given more than five — widen to three.
      const padded = [ticks[0] - step, ...ticks];
      return { min: padded[0], max: padded[padded.length - 1], step, ticks: padded.map((v) => Number(v.toFixed(6))) };
    }
  }
  return { min: lo, max: hi, step: hi - lo, ticks: [lo, hi] };
};

/**
 * Which labels of a row of labels can be drawn without touching (SK01: "colliding labels skipped, the current one
 * always shows"). `xs` are the labels' centres in order, `width` the room one needs; the one at `keep` always stays,
 * and the others are taken from the left while they clear the last one kept and the kept one.
 */
export const visibleLabels = (xs: number[], width: number, keep: number): boolean[] => {
  const shown = xs.map(() => false);
  if (xs.length === 0) return shown;
  const k = keep >= 0 && keep < xs.length ? keep : xs.length - 1;
  shown[k] = true;
  let last = -Infinity;
  for (let i = 0; i < xs.length; i++) {
    if (i === k) {
      last = xs[i];
      continue;
    }
    const clearsPrev = xs[i] - last >= width;
    const clearsKept = i > k || xs[k] - xs[i] >= width;
    if (clearsPrev && clearsKept) {
      shown[i] = true;
      last = xs[i];
    }
  }
  return shown;
};

/** A label's box on the chart: from `left` to `right`, its baseline at `y`. */
type LabelBox = { left: number; right: number; y: number };
const LINE_H = 16;
const touches = (a: LabelBox, b: LabelBox) => Math.abs(a.y - b.y) < LINE_H && a.left < b.right && a.right > b.left;

/**
 * Where the scheduled change's label goes (SK07): ending at its dot, else starting after it when there is room on the
 * right, else not drawn — it never covers the current amount, which always shows (SK01). The walk of 2026-12-02 found
 * "£4,170 scheduled · +1.7%" written over "£4,100".
 */
export const scheduledLabelAnchor = (
  dot: { x: number; y: number },
  width: number,
  current: LabelBox,
  rightEdge: number,
): "end" | "start" | null => {
  if (!touches({ left: dot.x - width, right: dot.x, y: dot.y }, current)) return "end";
  const start = { left: dot.x + 6, right: dot.x + 6 + width, y: dot.y };
  if (start.right <= rightEdge && !touches(start, current)) return "start";
  return null;
};
