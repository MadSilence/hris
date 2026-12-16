"use client";

import { useTranslations } from "next-intl";
import {
  Archive02Icon,
  ArchiveArrowUpIcon,
  Copy01Icon,
  Delete02Icon,
  PencilEdit02Icon,
  SentIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { RowAction, RowActionDestructive, RowActionSeparator, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import type { FormSummary } from "@/models/forms";
import { FormIconTile, useFormTitle } from "../shared";

export type FormCardActions = {
  onOpen: () => void;
  onSend: () => void;
  onDuplicate: () => void;
  onArchive: () => void;
  onUnarchive: () => void;
  onDelete: () => void;
};

/**
 * A form on the Forms page: opens the editor; the ⋯ appears on hover and stays for keyboard focus. A form somebody
 * answered offers no Delete — only the archive keeps its answers readable.
 */
export function FormCard({ form, canEdit, ...on }: { form: FormSummary; canEdit: boolean } & FormCardActions) {
  const t = useTranslations("forms");
  const tCommon = useTranslations("common");
  const name = useFormTitle()(form.name);
  const archived = form.archivedAt !== null;
  const tile = (icon: typeof SentIcon) => <Icon icon={icon} size="sm" className="text-tertiary" />;
  return (
    <li
      role="link"
      tabIndex={0}
      aria-label={name}
      data-test="form-card"
      onClick={on.onOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter") on.onOpen();
      }}
      className="group relative flex cursor-pointer items-start gap-3 rounded-card border border-divider bg-card p-4 shadow-card transition-colors hover:bg-subtle/40"
    >
      <FormIconTile colour={form.look.colour} icon={form.look.icon} />
      <div className="@container min-w-0 flex-1">
        <div className="truncate text-card-title text-primary" title={name}>
          {name}
        </div>
        {/* One line with a dot; a card too narrow for it gives each part its own line and drops the dot. */}
        <div className="mt-2.5 flex flex-col text-label font-normal text-tertiary @[13.5rem]:flex-row">
          <span className="whitespace-nowrap">{t("page.card.questions", { count: form.questionCount })}</span>
          <span className="whitespace-nowrap @[13.5rem]:before:px-1 @[13.5rem]:before:content-['·']">
            {t("page.card.sent", { count: form.timesSent })}
          </span>
        </div>
      </div>
      {canEdit && (
        <div
          className="absolute top-2 right-2 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100 has-[[data-state=open]]:opacity-100"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          <RowActionsMenu label={t("page.card.menu", { name })}>
            {archived ? (
              <RowAction icon={tile(ArchiveArrowUpIcon)} onClick={on.onUnarchive}>
                {t("page.archive.unarchive")}
              </RowAction>
            ) : (
              <>
                <RowAction icon={tile(SentIcon)} onClick={on.onSend}>
                  {t("send")}
                </RowAction>
                <RowAction icon={tile(PencilEdit02Icon)} onClick={on.onOpen}>
                  {tCommon("actions.edit")}
                </RowAction>
              </>
            )}
            <RowAction icon={tile(Copy01Icon)} onClick={on.onDuplicate}>
              {tCommon("actions.duplicate")}
            </RowAction>
            {!archived && (
              <RowAction icon={tile(Archive02Icon)} onClick={on.onArchive}>
                {t("page.archive.action")}
              </RowAction>
            )}
            {!form.hasAnswers && (
              <>
                <RowActionSeparator />
                <RowActionDestructive icon={<Icon icon={Delete02Icon} size="sm" />} onClick={on.onDelete}>
                  {tCommon("actions.delete")}
                </RowActionDestructive>
              </>
            )}
          </RowActionsMenu>
        </div>
      )}
    </li>
  );
}
