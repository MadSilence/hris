"use client";

import * as React from "react";
import { PauseIcon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";

import { Icon } from "@/components/desact/icon";
import { StatusBadge, type StatusTone } from "@/components/ui/StatusBadge";
import type { AutomationStatusBadgeProps } from "@/components/modules/automations/contracts";
import type { AutomationStatus } from "@/models/automations";

const TONES: Record<Exclude<AutomationStatus, "PAUSED">, StatusTone> = {
  ACTIVE: "approved",
  DRAFT: "draft",
  ARCHIVED: "archived",
};

/**
 * An automation's status. Paused has no tone of its own: it wears the inactive tone with the `pause` icon, drawn here
 * with that tone's classes because `StatusBadge` ties the icon to the tone. Draft is drawn here too — shorter,
 * transparent, a dashed hairline — not `StatusBadge`'s draft, which the rest of the product keeps.
 */
export const AutomationStatusBadge: React.FC<AutomationStatusBadgeProps & { size?: "sm" | "md" }> = ({ status, size = "md" }) => {
  const t = useTranslations("automations");
  if (status === "DRAFT") {
    return (
      <span
        data-slot="status-badge"
        data-status="draft"
        className={
          "inline-flex w-fit shrink-0 items-center gap-1 rounded-pill border border-dashed border-status-draft-border bg-card " +
          `text-hint font-semibold whitespace-nowrap text-status-draft-text ${size === "sm" ? "h-5 px-1.5" : "h-5.5 px-2"}`
        }
      >
        {/* A card's badge is the word alone. */}
        {size === "md" ? <Icon icon={PencilEdit02Icon} size="sm" className="size-3.5 text-status-draft-icon" /> : null}
        {t("status.DRAFT")}
      </span>
    );
  }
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
      {t("status.PAUSED")}
    </span>
  );
};
