import { PAGE } from "./paginate";

/** The printed page's side margin. */
export const SIDE = 76;
const NARROW_SIDE = 24;
const MARGIN = 24;
const SMALLEST = 0.84;

/**
 * How the page fits the room left for it. It is scaled as a whole, so its lines break where the printed ones do; with
 * the assistant open its side margins give way first. Under the smallest scale the area scrolls instead.
 */
export const fitPage = (room: number, assistantOpen: boolean): { side: number; width: number; scale: number } => {
  const free = room - 2 * MARGIN;
  const over = Math.max(0, PAGE.width - free);
  const side = assistantOpen ? Math.max(NARROW_SIDE, SIDE - Math.ceil(over / 2)) : SIDE;
  const width = PAGE.width - 2 * (SIDE - side);
  return { side, width, scale: room <= 0 ? 1 : Math.min(1, Math.max(SMALLEST, free / width)) };
};
