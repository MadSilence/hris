/**
 * The `@modal` slot on every address of the app that is not a caught news post: it draws nothing, so a soft move to
 * any page matches the slot instead of leaving it to Next's default state (walk 2026-11-30: a post opened from `/tasks`
 * or Home crashed the router with "initialTree is not iterable"), and a post open over a page closes when one moves on.
 *
 * Not one `[...catchAll]` at the slot's root: `(app)` is a route group, so a catch-all there reaches every address of
 * the site — `/login`, `/welcome`, signing — and Next 16's strict matching dropped those pages as routes that cannot
 * fill `(app)`'s `children` (WALK_QUESTIONS § 54, HARDENING_PLAN 3.5). So each top-level section of the app has its
 * own `<section>/page.tsx`, and `<section>/[...rest]/page.tsx` when the section has pages below it, re-exporting this
 * (a catch-all with no page under it is itself an unmatched page). A new section or sub-page adds its file;
 * `test/strictRouteMatching.test.ts` fails until it does.
 */
export default function EmptySlot() {
  return null;
}
