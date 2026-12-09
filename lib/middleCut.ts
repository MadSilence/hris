/**
 * How many last characters of a file or document name always stay in view — enough for "final v3.pdf", so versions
 * and endings can still be told apart when the start is cut.
 */
export const MIDDLE_CUT_TAIL = 12;

/**
 * A name split for a cut in the middle: the head may end in …, the tail never shrinks. A name too short to need a
 * tail of its own is all head.
 */
export const middleCutParts = (text: string, tail: number = MIDDLE_CUT_TAIL): { head: string; tail: string } => {
  const chars = Array.from(text);
  if (chars.length <= tail * 2) return { head: text, tail: "" };
  return { head: chars.slice(0, -tail).join(""), tail: chars.slice(-tail).join("") };
};
