import * as React from "react";
import { useTranslations } from "next-intl";
import { PencilEdit02Icon, UserQuestion01Icon } from "@hugeicons/core-free-icons";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { FloatingBarDock } from "@/components/ui/FloatingSaveBar";

const Pill: React.FC<{ icon: IconSvgElement; label: string; onClick: () => void }> = ({ icon, label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex h-12 items-center gap-2 rounded-canvas-bar border border-field bg-card pr-[22px] pl-[18px] text-record font-medium text-primary shadow-popover hover:bg-subtle"
  >
    <Icon icon={icon} className="size-[18px]" />
    {label}
  </button>
);

/** The record's one edit control while reading, floating in the window's bottom-right corner; editing, the save bar takes
 * over. `onRequest`: beside it, asking the person for what is empty. */
export const EditPill: React.FC<{ onClick: () => void; onRequest?: () => void }> = ({ onClick, onRequest }) => {
  const t = useTranslations("profileChanges");
  const tCommon = useTranslations("common");
  return (
    <FloatingBarDock>
      <div className="absolute right-[calc(40px-var(--page-padding-narrow))] bottom-[calc(28px-var(--page-padding-y))] flex gap-3 xl:right-[calc(40px-var(--page-padding))]">
        {onRequest && <Pill icon={UserQuestion01Icon} label={t("request.pill")} onClick={onRequest} />}
        <Pill icon={PencilEdit02Icon} label={tCommon("actions.edit")} onClick={onClick} />
      </div>
    </FloatingBarDock>
  );
};
