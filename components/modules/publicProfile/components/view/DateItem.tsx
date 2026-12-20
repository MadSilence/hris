import * as React from "react";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { cn } from "@/lib/cn";

/** A round tinted tile with its icon, a label and a value under it — a date, or where somebody is. */
export const DateItem: React.FC<{
  icon: IconSvgElement;
  label?: React.ReactNode;
  value: React.ReactNode;
  sub?: React.ReactNode;
  /** The value as a line of its own weight (Nomad), not a date under a label. */
  large?: boolean;
}> = ({ icon, label, value, sub, large = false }) => (
  <div className="flex items-center gap-3">
    <span className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-accent-subtle">
      <Icon icon={icon} size="md" className="text-accent-text" />
    </span>
    <div className="flex min-w-0 flex-col">
      {label && <span className="text-label font-normal text-secondary">{label}</span>}
      <span className={cn("text-primary", large ? "text-profile-time" : "text-body font-medium")}>{value}</span>
      {sub && <span className={cn("text-label font-normal", large ? "text-secondary" : "text-tertiary")}>{sub}</span>}
    </div>
  </div>
);
