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
import {
  RowAction,
  RowActionDestructive,
  RowActionSeparator,
  RowActionsMenu,
} from "@/components/ui/RowActionsMenu";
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
 * answered offers no Delete — only the archive keeps its answers readable — and somebody else's form takes a right of its own.
 */
export function FormCard({
  form,
  canEdit,
  canChange,
  ...on
}: { form: FormSummary; canEdit: boolean; canChange: boolean } & FormCardActions) {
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
      data-row={form.id}
      onClick={on.onOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter") on.onOpen();
      }}
      className="group relative flex h-[84px] w-[331px] cursor-pointer items-center gap-3 rounded-card border border-divider bg-card px-4 shadow-form-card transition-colors hover:bg-subtle/40"
    >
      <FormIconTile colour={form.look.colour} icon={form.look.icon} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-card-title text-primary" title={name}>
          {name}
        </div>
        <div className="mt-1 truncate text-label font-normal text-tertiary">
          {t("page.card.meta", {
            questions: t("page.card.questions", { count: form.questionCount }),
            // A flow's own copy says whose it is; how often it went out says little there.
            sent: form.usedBy
              ? t("page.card.usedBy", { flow: form.usedBy })
              : t("page.card.sent", { count: form.timesSent }),
          })}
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
              canChange && (
                <RowAction icon={tile(ArchiveArrowUpIcon)} onClick={on.onUnarchive}>
                  {t("page.archive.unarchive")}
                </RowAction>
              )
            ) : (
              <>
                <RowAction icon={tile(SentIcon)} onClick={on.onSend}>
                  {t("send")}
                </RowAction>
                {canChange && (
                  <RowAction icon={tile(PencilEdit02Icon)} onClick={on.onOpen}>
                    {tCommon("actions.edit")}
                  </RowAction>
                )}
              </>
            )}
            <RowAction icon={tile(Copy01Icon)} onClick={on.onDuplicate}>
              {tCommon("actions.duplicate")}
            </RowAction>
            {canChange && !archived && (
              <RowAction
                icon={tile(Archive02Icon)}
                onClick={on.onArchive}
              >
                {t("page.archive.action")}
              </RowAction>
            )}
            {canChange && !form.hasAnswers && (
              <>
                <RowActionSeparator />
                <RowActionDestructive
                  icon={<Icon icon={Delete02Icon} size="sm" />}
                  onClick={on.onDelete}
                >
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
