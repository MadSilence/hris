"use client";

import { useTranslations } from "next-intl";
import { Delete02Icon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { DropdownMenuItem } from "@/components/desact/dropdown-menu";
import { Icon } from "@/components/desact/icon";

/** Edit · Cancel of a scheduled change, for the menu of whatever shows it. */
export function ScheduledMenuItems({ onEdit, onCancel }: { onEdit: () => void; onCancel: () => void }) {
  const t = useTranslations("salary");
  return (
    <>
      <DropdownMenuItem onSelect={onEdit}>
        <Icon icon={PencilEdit02Icon} size="sm" />
        {t("panel.editScheduled")}
      </DropdownMenuItem>
      <DropdownMenuItem variant="destructive" onSelect={onCancel}>
        <Icon icon={Delete02Icon} size="sm" />
        {t("panel.cancelScheduled")}
      </DropdownMenuItem>
    </>
  );
}
