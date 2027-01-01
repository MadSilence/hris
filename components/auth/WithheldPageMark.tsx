"use client";

import { useEffect } from "react";
import { useWithheldPage } from "@/components/providers/AssistantContext";
import { nextAfterRefusal } from "@/components/modules/auth/impersonation/returnToAccount";

/**
 * Tells noddo the page in view is withheld, so its panel offers Home's ideas rather than the refused page's. Right after
 * "Back to my account", a refused page instead steps on to an earlier one the account may open.
 */
export function WithheldPageMark() {
  useWithheldPage();
  useEffect(() => {
    const next = nextAfterRefusal();
    if (next) window.location.replace(next);
  }, []);
  return null;
}
