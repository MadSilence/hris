"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon, ArrowRight01Icon, Folder01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { JobFamily } from "@/models/job";
import { FamilyActions } from "./FamilyActions";

/** A family over its roles: folds them, says how many there are. */
export const FamilyRow: React.FC<{
  family: JobFamily;
  roles: number;
  people: number;
  open: boolean;
  /** Absent while a search keeps every family open. */
  onToggle?: () => void;
}> = ({ family, roles, people, open, onToggle }) => {
  const t = useTranslations("structure.jobCatalog.list");
  const summary = [t("roles", { count: roles }), t("peopleCount", { count: people })].join(" · ");
  return (
    <div role="row" className="flex min-h-[51px] items-center gap-2.5 border-t border-divider px-[34px] pt-2">
      <span role="rowheader" className="flex min-w-0 flex-1 items-center gap-2.5">
        <button
          type="button"
          aria-expanded={open}
          aria-label={open ? t("fold", { name: family.name }) : t("unfold", { name: family.name })}
          disabled={!onToggle}
          onClick={onToggle}
          className="flex min-w-0 items-center gap-2.5 rounded-control outline-none focus-visible:shadow-focus"
        >
          <span className="flex shrink-0 items-center gap-1.5">
            <Icon icon={open ? ArrowDown01Icon : ArrowRight01Icon} size="sm" className="text-secondary" />
            <Icon icon={Folder01Icon} size="sm" className="size-[18px] text-accent-text" />
          </span>
          <span className="truncate text-profile-heading font-semibold text-primary">{family.name}</span>
        </button>
        <span className="shrink-0 text-label font-normal text-secondary">{summary}</span>
        {family.archived && <StatusBadge status="archived" />}
      </span>
      <span role="cell"><FamilyActions family={family} /></span>
    </div>
  );
};
