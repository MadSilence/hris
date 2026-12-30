"use client";

import { useState } from "react";
import { isSavedElsewhere } from "@/lib/errors/savedElsewhere";

/**
 * A save refused because somebody else saved first. Once their version is read, `moveOnto` puts the draft on it, so
 * the next save goes over what they saved and keeps every field changed here. Until a save is refused, a newer version
 * never moves a draft: that would hide the conflict.
 *
 * @param held the version the draft stands on
 * @param current the version read last
 */
export const useSavedElsewhere = <V extends number | string>(held: V | undefined, current: V | undefined, moveOnto: () => void) => {
  const [state, setState] = useState<"none" | "waiting" | "over">("none");
  if (state === "waiting" && held !== current) {
    setState("over");
    moveOnto();
  }
  return {
    /** Whether the page says so above its card. */
    shown: state !== "none",
    /** Any refusal: only a colleague's save counts. */
    refused: (refusal: unknown) => {
      if (isSavedElsewhere(refusal)) setState("waiting");
    },
    clear: () => setState("none"),
  };
};
