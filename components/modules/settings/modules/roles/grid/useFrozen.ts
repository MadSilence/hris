"use client";

import * as React from "react";

/**
 * What decides which rows a grid lists: what is saved, and what the draft held when the view was last switched. A
 * change never moves the rows under the hand that makes it.
 */
export const useFrozen = <T,>(saved: T, draft: T) => {
  const [taken, setTaken] = React.useState<{ saved: T; draft: T } | null>(null);
  const clean = draft === saved;
  React.useEffect(() => {
    if (clean) setTaken(null);
  }, [clean]);
  return {
    listed: !clean && taken?.saved === saved ? taken.draft : saved,
    refilter: () => setTaken({ saved, draft }),
  };
};
