/**
 * Every other address draws nothing in the `@modal` slot, so a soft move to any page matches the slot instead of
 * leaving it to Next's default state (walk 2026-11-30: a post opened from `/tasks` or Home crashed the router with
 * "initialTree is not iterable").
 */
export default function ModalCatchAll() {
  return null;
}
