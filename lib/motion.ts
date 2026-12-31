/**
 * Whether nothing may move here: the reader asked their system for less motion, or the browser cannot animate. Then
 * nothing waits for a motion to end either.
 */
export const standsStill = (): boolean =>
  typeof window === "undefined"
  || typeof Element.prototype.animate !== "function"
  || (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);

/** Waits while something is seen to happen; not at all where nothing moves. */
export const whileSeen = (ms: number): Promise<void> =>
  standsStill() ? Promise.resolve() : new Promise((resolve) => setTimeout(resolve, ms));
