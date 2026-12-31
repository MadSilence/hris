import * as React from "react";

/**
 * React's per-request memoisation. The App Router's React has it; the React 18 jest loads does not, and there the
 * function simply runs each time.
 */
export const perRequestCache: <F extends (...args: never[]) => unknown>(fn: F) => F =
  (React as { cache?: <F>(fn: F) => F }).cache ?? ((fn) => fn);
