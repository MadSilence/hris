import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowTurnBackwardIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

/**
 * Under a field changed in this edit: "Was ~~old value~~ · Undo". No dot and no coloured outline — the line is enough.
 * A field that was empty says only Undo.
 */
export const ChangedFieldNote: React.FC<{ was?: React.ReactNode; onUndo: () => void }> = ({ was, onUndo }) => {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-label font-normal text-tertiary">
      {was != null && was !== "" && (
        <span className="min-w-0 [overflow-wrap:anywhere]">
          {t.rich("profile.record.was", { old: () => <s className="line-through">{was}</s> })}
        </span>
      )}
      <button
        type="button"
        onClick={onUndo}
        className="inline-flex items-center gap-1 font-medium text-secondary hover:text-primary"
      >
        <Icon icon={ArrowTurnBackwardIcon} className="size-3.5" />
        {tCommon("actions.undo")}
      </button>
    </div>
  );
};
