import * as React from "react";
import { useTranslations } from "next-intl";
import { PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { FloatingBarDock } from "@/components/ui/FloatingSaveBar";

/** The record's one edit control while reading, floating in the window's bottom-right corner; editing, the save bar takes over. */
export const EditPill: React.FC<{ onClick: () => void }> = ({ onClick }) => {
  const tCommon = useTranslations("common");
  return (
    <FloatingBarDock>
      <button
        type="button"
        onClick={onClick}
        className="absolute right-[calc(40px-var(--page-padding-narrow))] bottom-[calc(28px-var(--page-padding-y))] flex h-12 items-center gap-2 rounded-(--radius-canvas-bar) border border-field bg-card pr-[22px] pl-[18px] text-record font-medium text-primary shadow-dialog hover:bg-subtle xl:right-[calc(40px-var(--page-padding))]"
      >
        <Icon icon={PencilEdit02Icon} className="size-[18px]" />
        {tCommon("actions.edit")}
      </button>
    </FloatingBarDock>
  );
};
