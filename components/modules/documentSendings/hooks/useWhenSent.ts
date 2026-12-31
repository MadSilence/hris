"use client";

import * as React from "react";
import { useInvalidateSigning } from "@/components/modules/signing/hooks/useSigning";

/** A sending that has just ended opened tasks, signings and perhaps a notice: everything that shows them is read again. */
export const useWhenSent = (sendingNow: number) => {
  const invalidate = useInvalidateSigning();
  const before = React.useRef(sendingNow);
  React.useEffect(() => {
    if (sendingNow < before.current) void invalidate();
    before.current = sendingNow;
  }, [sendingNow, invalidate]);
};
