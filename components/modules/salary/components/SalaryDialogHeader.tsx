"use client";

import type { ReactNode } from "react";
import { DialogTitle } from "@/components/desact/dialog";
import { HideAmountsToggle } from "../hideAmounts";

/**
 * A Salary window's header: the title, then **Hide amounts** — the same switch as the tab and the page, so pressing it
 * here hides the amounts behind the window at once — then room for the dialog's own ×.
 */
export function SalaryDialogHeader({ title, after }: { title: ReactNode; after?: ReactNode }) {
  return (
    <div className="flex min-w-0 items-center gap-3 pr-9">
      <DialogTitle className="min-w-0 flex-1 truncate">{title}</DialogTitle>
      {after}
      <HideAmountsToggle tone="mist" />
    </div>
  );
}
