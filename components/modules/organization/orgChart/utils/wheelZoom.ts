/** A mouse wheel turned with ⌘ or Ctrl held: a small step a notch. */
const WHEEL_RATE = 0.0025;
/** Fingers on a trackpad: one pinch across it goes from the whole chart to about 100 %. */
const PINCH_RATE = 0.01;
/** A wheel's notch comes as one jump of this many pixels or more; a pinch comes as many small ones. */
const NOTCH = 100;

type Wheel = Pick<WheelEvent, "ctrlKey" | "metaKey" | "deltaY" | "deltaMode">;

/**
 * What a wheel event multiplies the zoom by, or null when it pans. A browser reports a pinch as a wheel with Ctrl
 * down, so only a Ctrl nobody is holding means fingers.
 */
export function wheelZoomFactor(event: Wheel, controlHeld: boolean): number | null {
  if (!event.ctrlKey && !event.metaKey) return null;
  const pinch = event.ctrlKey && !controlHeld && event.deltaMode === 0 && Math.abs(event.deltaY) < NOTCH;
  return Math.exp(-event.deltaY * (pinch ? PINCH_RATE : WHEEL_RATE));
}
