"use client";

import { useState } from "react";

/**
 * The close path of a dialog holding a draft: a clean form closes, a dirty one asks first through
 * `ConfirmCancelModal`, and nothing closes while a save is running. With `onSave` the question offers Save beside
 * Don't save; without it, only to discard.
 */
export function useConfirmDiscard({
  dirty,
  busy = false,
  onClose,
  onSave,
  changes,
}: {
  dirty: boolean;
  busy?: boolean;
  onClose: () => void;
  onSave?: () => void | Promise<boolean>;
  /** How many fields differ, said beside Save. */
  changes?: number;
}) {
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
      onSaveAction: onSave,
      changes,
    },
  };
}
