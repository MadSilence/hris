"use client";

import { useState } from "react";

/**
 * The close path of a dialog holding a draft: a clean form closes, a dirty one asks first through
 * `ConfirmCancelModal`, and nothing closes while a save is running.
 */
export function useConfirmDiscard({ dirty, busy = false, onClose }: { dirty: boolean; busy?: boolean; onClose: () => void }) {
  const [asking, setAsking] = useState(false);
  return {
    requestClose: () => {
      if (busy) return;
      if (dirty) setAsking(true);
      else onClose();
    },
    confirmProps: {
      isOpen: asking,
      onCancelAction: () => setAsking(false),
      onConfirmAction: () => {
        setAsking(false);
        onClose();
      },
    },
  };
}
