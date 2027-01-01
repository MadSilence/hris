import type * as React from "react";

/** A focused row opens on Enter; Enter on a control inside it is that control's. */
export const onRowEnter = (open: () => void) => (event: React.KeyboardEvent<HTMLElement>) => {
  if (event.key !== "Enter" || event.target !== event.currentTarget) return;
  event.preventDefault();
  open();
};

/**
 * A row opens on one click, but not when the click came from a control inside it or from a menu portalled
 * out of it (React bubbles a portal's clicks through the row).
 */
export const isRowClick = (event: React.MouseEvent<HTMLElement>) => {
  const target = event.target as HTMLElement | null;
  if (!target || !event.currentTarget.contains(target)) return false;
  return !target.closest("button, a, input, label, [role='checkbox'], [role='menuitem'], [data-row-control]");
};
