import type { Box } from "./place";

const boxOf = (rect: DOMRect): Box => ({ left: rect.left, top: rect.top, width: rect.width, height: rect.height });

const MOST_WORDS = 4000;
const PRESSED = "button, a[href], [role='tab'], [role='button']";

/** Every line of text, field, button and link a reader sees under `root`, but for what the hint points at and the hint itself. */
export const wordsOn = (root: HTMLElement, target: Element): Box[] => {
  const boxes: Box[] = [];
  const seen = (rect: DOMRect) =>
    rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.right > 0 && rect.top < window.innerHeight && rect.left < window.innerWidth;
  const add = (rect: DOMRect) => {
    if (seen(rect)) boxes.push(boxOf(rect));
  };
  const skipped = (el: Element | null) => !el || target.contains(el) || (el.contains(target) && el.matches(PRESSED)) || el.closest("[data-hint-card], script, style") !== null;
  // A handle nobody sees, such as the one along the sidebar's edge, is empty space.
  const blank = (el: Element) => el.matches("button, a") && !el.textContent?.trim() && !el.querySelector("svg, img");
  root.querySelectorAll(`input, textarea, select, img, ${PRESSED}`).forEach((el) => {
    if (!skipped(el) && !blank(el)) add(el.getBoundingClientRect());
  });
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(), count = 0; node && count < MOST_WORDS; node = walker.nextNode()) {
    if (!node.nodeValue?.trim() || skipped(node.parentElement)) continue;
    count += 1;
    range.selectNodeContents(node);
    Array.from(range.getClientRects()).forEach(add);
  }
  return boxes;
};

/** What the hint points at: the mark itself, or the button it is written on when it marks only its words. */
export const hintTarget = (mark: string): HTMLElement | null => {
  const marked = Array.from(document.querySelectorAll<HTMLElement>("[data-hint]")).find((el) => el.dataset.hint === mark);
  if (!marked) return null;
  return marked.closest<HTMLElement>(PRESSED) ?? marked;
};

/** On screen whole, and nothing of the page lies over its middle. */
export const inSight = (el: HTMLElement): boolean => {
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return false;
  if (rect.top < 0 || rect.left < 0 || rect.bottom > window.innerHeight || rect.right > window.innerWidth) return false;
  const over = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
  return !over || el.contains(over) || over.contains(el);
};

const GAP = 4;

/** The outline round it: its own box and corners, a little larger. */
export const ringOf = (el: HTMLElement): { box: Box; radius: string } => {
  const { left, top, width, height } = boxOf(el.getBoundingClientRect());
  const style = getComputedStyle(el);
  const corner = (value: string) => `${(Number.parseFloat(value) || 6) + GAP}px`;
  return {
    box: { left: left - GAP, top: top - GAP, width: width + 2 * GAP, height: height + 2 * GAP },
    radius: [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomRightRadius, style.borderBottomLeftRadius].map(corner).join(" "),
  };
};
