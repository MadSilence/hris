"use client";

import { useState } from "react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { fallbackErrorMessage } from "@/lib/errors/errorMessages";
import type { ActionResult } from "@/lib/errors/withActionError";

/**
 * One action on a person from a window that stays open while it runs and says why it was refused: busy, the refusal,
 * and what follows a success.
 */
export const usePersonAction = () => {
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** True once it went through and `done` has run. */
  const run = async (
    call: () => Promise<ActionResult<unknown>>,
    done: () => void | Promise<void>,
    fallback: string | null = null,
  ): Promise<boolean> => {
    if (isBusy) return false;
    setIsBusy(true);
    setError(null);
    try {
      let result: ActionResult<unknown>;
      try {
        result = await call();
      } catch {
        // The call itself never came back: offline, or the app was updated under this page.
        setError(fallbackErrorMessage());
        return false;
      }
      if (result.status !== ActionStatus.SUCCESS) {
        setError(result.errorMessage ?? fallback);
        return false;
      }
      await done();
      return true;
    } finally {
      setIsBusy(false);
    }
  };

  return { run, isBusy, error, clearError: () => setError(null) };
};
