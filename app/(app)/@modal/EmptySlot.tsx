/**
 * The `@modal` slot on every address that is not a caught news post: draws nothing, so a soft move matches the slot
 * instead of Next's default state (which crashes the router). Not one root `[...catchAll]` — in a route group it
 * would catch every address and Next 16's strict matching drops those pages; each top-level section re-exports this
 * (`test/strictRouteMatching.test.ts` enforces it).
 */
export default function EmptySlot() {
  return null;
}
