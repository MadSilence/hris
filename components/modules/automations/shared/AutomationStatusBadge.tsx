"use client";

import * as React from "react";
import { PauseIcon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";

import { Icon } from "@/components/desact/icon";
import { StatusBadge, type StatusTone } from "@/components/ui/StatusBadge";
import type { AutomationStatusBadgeProps } from "@/components/modules/automations/contracts";
import type { AutomationPause, AutomationStatus } from "@/models/automations";

const TONES: Record<Exclude<AutomationStatus, "PAUSED">, StatusTone> = {
  ACTIVE: "approved",
  DRAFT: "draft",
  ARCHIVED: "archived",
};

/** The flow stopped by itself, so somebody has to look at it. No reason, or by hand, is a person's own choice. */
export const stoppedByItself = (automation: { status: AutomationStatus; pause: AutomationPause | null }): boolean =>
  automation.status === "PAUSED" && Boolean(automation.pause) && automation.pause?.reason !== "MANUAL";

/**
 * An automation's status. Paused has no tone of its own: it wears the inactive tone with the `pause` icon, drawn here
 * with that tone's classes because `StatusBadge` ties the icon to the tone.
 */
export const AutomationStatusBadge: React.FC<AutomationStatusBadgeProps & { size?: "sm" | "md" }> = ({ status, stopped = false, size = "md" }) => {
  const t = useTranslations("automations");
  if (status !== "PAUSED") return <StatusBadge status={TONES[status]} label={t(`status.${status}`)} size={size} />;
  return (
    <span
      data-slot="status-badge"
      data-status="inactive"
      className={
        "inline-flex w-fit shrink-0 items-center gap-1 rounded-pill bg-status-inactive-bg text-hint font-semibold " +
        `whitespace-nowrap text-status-inactive-text ${size === "sm" ? "h-5 px-1.5" : "h-6 px-2"}`
      }
    >
      <Icon icon={PauseIcon} size="sm" className="size-3.5 text-status-inactive-icon" />
      {t(stopped ? "status.STOPPED" : "status.PAUSED")}
    </span>
  );
};
