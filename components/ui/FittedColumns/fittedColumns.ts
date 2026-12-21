/**
 * Columns that fit their content. A column is as wide as its longest value or title (measured, padding included), up
 * to its cap. Spare room is shared in proportion to those widths, and a short window takes it back the same way, down
 * to each column's least width — past that the table scrolls sideways. So a column is never cut while another has
 * room, and the columns never come out equal unless their contents are.
 */
export type ColumnFit = {
  /** The widest the column grows to fit its content. */
  cap: number;
  /** Under this the column does not shrink; the table scrolls instead. */
  least: number;
  /** Before anything is measured: a likely width, so the columns barely move after. */
  guess: number;
  /** Never narrower than its widest value: a date cut short reads as a different date. */
  whole?: boolean;
};

export type FittedTrack = { css: string; min: number };

/** The column's share weight: its measured content width, capped. */
export const fitWidth = (fit: ColumnFit, natural?: number): number =>
  Math.round(Math.min(Math.max(natural ?? fit.guess, 1), fit.cap));

/** A grid track: `minmax(least, width fr)`, so the grid itself shares the spare room by width. */
export function fittedTrack(fit: ColumnFit, natural?: number): FittedTrack {
  return { css: `minmax(${fit.least}px,${fitWidth(fit, natural)}fr)`, min: fit.least };
}

/**
 * The same sharing in pixels, for an HTML table, which has no `fr`: `available` is shared by width, and a column whose
 * share falls under its least width is held there while the others share the rest. Under the sum of the least widths
 * every column is at its least.
 */
export function fitWidths(fits: ColumnFit[], naturals: ReadonlyArray<number | undefined>, available: number): number[] {
  const weights = fits.map((fit, i) => fitWidth(fit, naturals[i]));
  const out = fits.map((fit) => fit.least);
  const open = new Set(fits.map((_, i) => i));
  let free = available;
  for (;;) {
    const total = [...open].reduce((sum, i) => sum + weights[i], 0);
    if (open.size === 0 || total === 0) return out;
    const held = [...open].filter((i) => (free * weights[i]) / total < fits[i].least);
    if (held.length === 0) {
      for (const i of open) out[i] = (free * weights[i]) / total;
      return out;
    }
    for (const i of held) {
      open.delete(i);
      free -= fits[i].least;
    }
  }
}
