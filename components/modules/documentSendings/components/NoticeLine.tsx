import * as React from "react";
import { Alert02Icon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

/** One line of warning on a page, with what to do about it on the right. */
export const NoticeLine: React.FC<{
  children: React.ReactNode;
  action: React.ReactNode;
  onClear?: { label: string; onClick: () => void; busy: boolean };
}> = ({ children, action, onClear }) => (
  <div className="flex items-center gap-2.5 rounded-tint bg-status-pending-bg px-3.5 py-3 text-body text-status-pending-text">
    <Icon icon={Alert02Icon} size="sm" className="size-[18px] shrink-0 text-status-pending-icon" />
    <span className="min-w-0 flex-1">{children}</span>
    <span className="shrink-0 font-medium">{action}</span>
    {onClear && (
      <button
        type="button"
        aria-label={onClear.label}
        disabled={onClear.busy}
        onClick={onClear.onClick}
        className="inline-flex shrink-0 rounded-control p-0.5 outline-none hover:opacity-70 focus-visible:shadow-focus"
      >
        <Icon icon={Cancel01Icon} size="sm" />
      </button>
    )}
  </div>
);
