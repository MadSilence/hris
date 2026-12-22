"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Archive02Icon, ArchiveArrowUpIcon, Copy01Icon, Delete02Icon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { ListToolbar } from "@/components/ui/ListToolbar";
import { ListEmptyState } from "@/components/feedback/ListEmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { useMayChange } from "@/components/auth/useMayChange";
import { useCanAccess } from "@/components/auth/useAccess";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { RowAction, RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { ArchiveConsequencesNotice, useArchiveImpact, useRestoreAsking } from "@/components/modules/archive";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useShortDates } from "@/lib/date";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import {
  archiveReviewFormAction,
  deleteReviewFormAction,
  unarchiveReviewFormAction,
} from "@/components/modules/reviews/actions/reviewFormActions";
import { useInvalidateReviewForms, useReviewForms } from "@/components/modules/reviews/hooks";
import type { ReviewFormSummary } from "@/models/reviews";
import { AddReviewFormDialog } from "./AddReviewFormDialog";
import { DuplicateReviewFormDialog } from "./DuplicateReviewFormDialog";
import { MentionText } from "./editor/MentionText";

export const reviewFormHref = (id: string) => `/reviews/forms/${id}`;

/**
 * Reviews → Forms: the questionnaires a review cycle asks its reviewers to fill in.
 * A quiet list — the name, how many questions, when it changed — each opening its editor.
 */
export function ReviewFormsContainer() {
  const t = useTranslations("reviews");
  const shortDates = useShortDates();
  const tCommon = useTranslations("common");
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [adding, setAdding] = useState(false);
  const [confirm, setConfirm] = useState<{ kind: "archive" | "delete" | "duplicate"; form: ReviewFormSummary } | null>(null);

  const { data, isLoading, error } = useReviewForms();
  const invalidate = useInvalidateReviewForms();
  const canEdit = useCanAccess("REVIEWS.FORM", "EDIT");
  const canManage = useCanAccess("REVIEWS.FORM", "MANAGE");
  const mayChange = useMayChange("REVIEWS.FORM");

  const all = useMemo(() => data ?? [], [data]);
  const archivedCount = all.filter((f) => f.archivedAt).length;
  const rows = all
    .filter((f) => Boolean(f.archivedAt) === showArchived)
    .filter((f) => !query.trim() || f.name.toLowerCase().includes(query.trim().toLowerCase()));

  const run = async (result: Promise<{ status: ActionStatus; errorMessage?: string }>) => {
    const res = await result;
    if (res.status !== ActionStatus.SUCCESS) return res.errorMessage ?? t("error.generic");
    await invalidate();
    return null;
  };

  const open = (f: ReviewFormSummary) => router.push(reviewFormHref(f.id));

  const impact = useArchiveImpact("reviews/forms", confirm?.form.id ?? null, confirm !== null && confirm.kind !== "duplicate");
  const consequences = (
    <ArchiveConsequencesNotice
      automations={impact.data?.automations}
      isLoading={impact.isLoading}
      isError={impact.isError}
    />
  );
  const restoreFlow = useRestoreAsking({
    resource: "reviews/forms",
    restore: async (id) => {
      const res = await unarchiveReviewFormAction(id);
      if (res.status === ActionStatus.SUCCESS) await invalidate();
      return res;
    },
  });

  return (
    <div className="space-y-4">
      <ListToolbar
        search={{ searchIn: "forms", value: query, onChange: setQuery }}
        archived={archivedCount > 0 ? { count: archivedCount, showing: showArchived, onChange: setShowArchived } : undefined}
        primary={
          <PermissionGate resource="REVIEWS.FORM" action="EDIT">
            {/* Blank, or one of the library's self, manager and peer forms — the dialog asks. */}
            <Button glyph="add" type="button" onClick={() => setAdding(true)}>
              {t("forms.addForm")}
            </Button>
          </PermissionGate>
        }
      />

      {error ? (
        <ErrorState error={error} />
      ) : isLoading ? (
        <ul className="space-y-2" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <li key={i} className="flex h-[72px] items-center gap-4 rounded-card border border-divider px-5">
              <div className="h-4 w-48 shimmer rounded-tag bg-mist" />
              <div className="ml-auto h-3 w-28 shimmer rounded-tag bg-mist" />
            </li>
          ))}
        </ul>
      ) : rows.length === 0 ? (
        <ListEmptyState
          query={query}
          archivedView={showArchived}
          scene="forms"
          title={t("forms.empty.title")}
          description={t("forms.empty.description")}
          onCreate={() => setAdding(true)}
          createLabel={t("forms.addForm")}
          createAccess={{ resource: "REVIEWS.FORM", action: "EDIT" }}
        />
      ) : (
        <ul className="space-y-2">
          {rows.map((f) => (
            <li
              key={f.id}
              role="link"
              tabIndex={0}
              aria-label={f.name}
              data-test="review-form-row"
              onClick={() => open(f)}
              onKeyDown={(e) => { if (e.key === "Enter") open(f); }}
              className="flex cursor-pointer items-center gap-4 rounded-card border border-divider bg-card px-5 py-4 transition-colors hover:border-divider hover:bg-subtle/40"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate font-medium text-primary">{f.name}</span>
                  {f.archivedAt && <StatusBadge status="archived" />}
                </div>
                <div className="mt-0.5 truncate text-hint text-tertiary">
                  {t("forms.row.facts", { count: f.questionCount, date: shortDates.date(f.updatedAt) })}
                  {f.description && <> · <MentionText text={f.description} /></>}
                </div>
              </div>
              {(canEdit || canManage) && (
                <div onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                  <RowActionsMenu label={t("forms.row.actions")}>
                    {mayChange(f.createdBy) && !f.archivedAt && (
                      <RowAction icon={<Icon icon={PencilEdit02Icon} size="sm" className="text-tertiary" />} onClick={() => open(f)}>
                        {tCommon("actions.edit")}
                      </RowAction>
                    )}
                    {canEdit && (
                      <RowAction icon={<Icon icon={Copy01Icon} size="sm" className="text-tertiary" />} onClick={() => setConfirm({ kind: "duplicate", form: f })}>
                        {tCommon("actions.duplicate")}
                      </RowAction>
                    )}
                    {canManage && (f.archivedAt ? (
                      <RowAction
                        icon={<Icon icon={ArchiveArrowUpIcon} size="sm" className="text-tertiary" />}
                        onClick={() => void restoreFlow.start(f)}
                      >
                        {t("forms.row.unarchive")}
                      </RowAction>
                    ) : (
                      <RowAction icon={<Icon icon={Archive02Icon} size="sm" className="text-tertiary" />} onClick={() => setConfirm({ kind: "archive", form: f })}>
                        {tCommon("actions.archive")}
                      </RowAction>
                    ))}
                    {mayChange(f.createdBy) && (
                      <RowActionDestructive icon={<Icon icon={Delete02Icon} size="sm" />} onClick={() => setConfirm({ kind: "delete", form: f })}>
                        {tCommon("actions.delete")}
                      </RowActionDestructive>
                    )}
                  </RowActionsMenu>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <AddReviewFormDialog
        open={adding}
        existingForms={all}
        onCloseAction={() => setAdding(false)}
        onAddedAction={async (form) => {
          setAdding(false);
          await invalidate();
          router.push(reviewFormHref(form.id));
        }}
      />

      {restoreFlow.dialog}
      <DuplicateReviewFormDialog
        form={confirm?.kind === "duplicate" ? confirm.form : null}
        onCancelAction={() => setConfirm(null)}
        onDoneAction={async (copyId) => {
          await invalidate();
          setConfirm(null);
          router.push(reviewFormHref(copyId));
        }}
      />

      <ConfirmActionModal
        isOpen={confirm?.kind === "archive"}
        title={t("forms.archiveDialog.title")}
        description={t.rich("forms.archiveDialog.body", { name: confirm?.form.name ?? "", b: (c) => <strong>{c}</strong> })}
        confirmLabel={tCommon("actions.archive")}
        confirmDisabled={impact.isLoading}
        onCancelAction={() => setConfirm(null)}
        onRunAction={async () => {
          const problem = confirm ? await run(archiveReviewFormAction(confirm.form.id)) : null;
          if (!problem) setConfirm(null);
          return problem;
        }}
      >
        {consequences}
      </ConfirmActionModal>

      <ConfirmActionModal
        isOpen={confirm?.kind === "delete"}
        title={t("forms.deleteDialog.title")}
        description={t.rich("forms.deleteDialog.body", { name: confirm?.form.name ?? "", b: (c) => <strong>{c}</strong> })}
        confirmLabel={tCommon("actions.delete")}
        destructive
        confirmDisabled={impact.isLoading}
        onCancelAction={() => setConfirm(null)}
        onRunAction={async () => {
          const problem = confirm ? await run(deleteReviewFormAction(confirm.form.id)) : null;
          if (!problem) setConfirm(null);
          return problem;
        }}
      >
        {consequences}
      </ConfirmActionModal>
    </div>
  );
}
