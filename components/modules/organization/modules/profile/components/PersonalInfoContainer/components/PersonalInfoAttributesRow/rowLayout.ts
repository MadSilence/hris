/**
 * A profile row: label beside its value. The profile page gives the label a fixed column; a narrow column — a narrow
 * page, or the welcome's column — gives it a share, or the field is left a sliver.
 */
const NARROW = "grid-cols-[minmax(7rem,40%)_minmax(0,1fr)] [overflow-wrap:anywhere]";
const WIDE = "grid-cols-[minmax(14rem,18rem)_1fr] @max-[1000px]/page:grid-cols-[minmax(7rem,40%)_minmax(0,1fr)] @max-[1000px]/page:[overflow-wrap:anywhere]";

export const rowLayout = (compact: boolean): string => `grid gap-5 py-4 ${compact ? NARROW : WIDE}`;
