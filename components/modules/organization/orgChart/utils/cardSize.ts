import type { Size } from "@/components/modules/organization/orgChart/layout/orgLayout";

export const CARD_W = 240;
export const CARD_H = 120;
/** A name on two lines adds one line to the card. */
export const CARD_H_TWO_LINES = 142;
/** Wide enough for the manager's full name and Change on one line. */
export const PICKED_W = 358;
/** A department's, a team's or the company's card. */
export const UNIT_W = 238;

/**
 * The name's room on a card: 240 less the border, the padding, the avatar and its gap, and the corner kept for a tag.
 * Without the border a name a pixel or two too wide wraps on a card sized for one line, and squeezes the rows under it.
 */
export const NAME_ROOM = 240 - 2 * 1 - 2 * 16 - 32 - 10 - 44;
const NAME_FONT = "600 15px Inter, system-ui, sans-serif";
/** Without a canvas (a test, an old browser): an Inter 15/600 letter is about this wide. */
const AVERAGE_LETTER = 8.2;

let context: CanvasRenderingContext2D | null | undefined;

const measure = (text: string): number => {
  if (context === undefined) {
    try {
      context = typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d");
    } catch {
      context = null;
    }
  }
  if (!context) return text.length * AVERAGE_LETTER;
  context.font = NAME_FONT;
  return context.measureText(text).width;
};

const widths = new Map<string, number>();

/** Whether a name needs the card's second line: its card is then 142 high. */
export function nameWraps(name: string): boolean {
  let w = widths.get(name);
  if (w === undefined) {
    w = measure(name);
    widths.set(name, w);
  }
  return w > NAME_ROOM;
}

export function personCardSize(name: string): Size {
  return { w: CARD_W, h: nameWraps(name) ? CARD_H_TWO_LINES : CARD_H };
}
