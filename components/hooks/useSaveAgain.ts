"use client";

import { useEffect, useRef } from "react";

/** How often a save that never reached the server is tried again. */
export const SAVE_AGAIN_MS = 10_000;

/** While the last save did not reach the server, tries it again on its own: nothing typed since would start one. */
export const useSaveAgain = (notReached: boolean, save: () => Promise<unknown>) => {
  const latest = useRef(save);
  latest.current = save;
  useEffect(() => {
    if (!notReached) return;
    let timer: ReturnType<typeof setTimeout>;
    let over = false;
    const wait = () => {
      timer = setTimeout(async () => {
        await latest.current();
        if (!over) wait();
      }, SAVE_AGAIN_MS);
    };
    wait();
    return () => {
      over = true;
      clearTimeout(timer);
    };
  }, [notReached]);
};
