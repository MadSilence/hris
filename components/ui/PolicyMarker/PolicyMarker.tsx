import * as React from "react";
import { cn } from "@/lib/cn";
import { toTagColor } from "@/lib/theme/tags";
import { LEAVE_CLASSES } from "@/lib/theme/leave";

/**
 * A time off policy's colour beside its name — a dot on a tint; one pattern wherever a policy is named. On a calendar
 * the colour is a pill (`lib/theme/leave.ts`). With no colour (a policy the reader may not see) it is gray, "Away".
 * `size="sm"` fits a 28-high select; `pending` is the legend's dashed ring for "Waiting for approval".
 */
export const PolicyMarker: React.FC<{
  color: string | null | undefined;
  size?: "md" | "sm";
  pending?: boolean;
  className?: string;
}> = ({ color, size = "md", pending = false, className }) => {
  const name = toTagColor(color);
  const leave = LEAVE_CLASSES[name];
  const box = size === "sm" ? "size-3.5" : "size-4";
  if (pending) {
    return (
      <span aria-hidden data-policy-color={name}
            className={cn("inline-block shrink-0 rounded-pill border-[1.5px] border-dashed", box, leave.border, className)} />
    );
  }
  return (
    <span aria-hidden data-policy-color={name}
          className={cn("inline-grid shrink-0 place-items-center rounded-pill", box, leave.fill, className)}>
      <span className={cn("rounded-pill", size === "sm" ? "size-[7px]" : "size-2", leave.edge)} />
    </span>
  );
};
