"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/desact/skeleton";
import { EmptyState, NoResults } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ArchivedToggle } from "@/components/ui/ArchivedToggle";
import { SearchBox } from "@/components/ui/SearchBox";
import { useCanAccess } from "@/components/auth/useAccess";
import { ActionStatus } from "@/components/models/ActionStatus";
import { fallbackErrorMessage } from "@/lib/errors/errorMessages";
import { showActionError, showSuccess } from "@/lib/errors/errorToast";
import {
  archiveTemplateAction,
  deleteTemplateAction,
  duplicateTemplateAction,
  unarchiveTemplateAction,
} from "@/components/modules/lifecycle/actions/lifecycleActions";
import { useInvalidateLifecycle } from "@/components/modules/lifecycle/hooks";
import { ConfirmDialog } from "@/components/modules/lifecycle/shared/ConfirmDialog";
import type { TemplateSummary } from "@/models/lifecycle";
import { byType, PROCESS_TYPES } from "./ongoingModel";
import { Column, Columns } from "./OngoingTab";
import { TemplateCard, templateEditorHref, type TemplateMenuItem } from "./TemplateCard";

type Query = { data?: TemplateSummary[]; isLoading: boolean; error: unknown; refetch: () => unknown };

/**
 * Lifecycle › Templates: the company's templates in two columns, searched, with the archived ones apart. Archive and
 * Delete ask first; Delete is offered only for a template no process ever used. Duplicate opens the copy at once.
 */
export const TemplatesTab: React.FC<{ templates: Query }> = ({ templates }) => {
  const t = useTranslations("lifecycle");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const invalidate = useInvalidateLifecycle();
  const can = {
    edit: useCanAccess("PEOPLE.LIFECYCLE_TEMPLATES", "EDIT"),
    manage: useCanAccess("PEOPLE.LIFECYCLE_TEMPLATES", "MANAGE"),
  };
  const [query, setQuery] = React.useState("");
  const [showArchived, setShowArchived] = React.useState(false);
  const [confirm, setConfirm] = React.useState<{ kind: "archive" | "delete"; template: TemplateSummary } | null>(null);

  const all = React.useMemo(() => templates.data ?? [], [templates.data]);
  const archivedCount = all.filter((tpl) => tpl.archivedAt).length;
  const q = query.trim().toLowerCase();
  const shown = all
    .filter((tpl) => Boolean(tpl.archivedAt) === showArchived)
    .filter((tpl) => !q || tpl.name.toLowerCase().includes(q) || (tpl.description ?? "").toLowerCase().includes(q));
  const columns = byType(shown);

  const settle = async (result: Promise<{ status: ActionStatus; errorMessage?: string }>): Promise<string | null> => {
    const res = await result;
    if (res.status !== ActionStatus.SUCCESS) return res.errorMessage ?? fallbackErrorMessage();
    await invalidate();
    return null;
  };

  const pick = async (item: TemplateMenuItem, template: TemplateSummary) => {
    switch (item) {
      case "edit":
        router.push(templateEditorHref(template.id));
        return;
      case "duplicate": {
        const res = await duplicateTemplateAction(template.id);
        if (res.status !== ActionStatus.SUCCESS || !res.data) {
          showActionError(res);
          return;
        }
        await invalidate();
        showSuccess(t("lifecyclePage.templateCard.duplicated"));
        router.push(templateEditorHref(res.data.id));
        return;
      }
      case "unarchive": {
        const problem = await settle(unarchiveTemplateAction(template.id));
        if (problem) showActionError({ errorMessage: problem });
        return;
      }
      case "archive":
      case "delete":
        setConfirm({ kind: item, template });
    }
  };

  const body = (() => {
    if (templates.error) return <ErrorState error={templates.error} onRetry={() => void templates.refetch()} />;
    if (templates.isLoading) return <TemplatesSkeleton />;
    if (all.length === 0) {
      return <EmptyState scene="templates" title={t("lifecyclePage.templateCard.emptyTitle")} description={t("lifecyclePage.templateCard.emptyDescription")} />;
    }
    if (shown.length === 0) return <NoResults title={tCommon("emptyState.nothingCalled", { query: query.trim() })} />;
    return (
      <Columns>
        {PROCESS_TYPES.map((type) => (
          <Column key={type} type={type} count={columns[type].length}>
            {columns[type].map((tpl) => (
              <TemplateCard key={tpl.id} template={tpl} can={can} onPick={(item, template) => void pick(item, template)} />
            ))}
          </Column>
        ))}
      </Columns>
    );
  })();

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <SearchBox searchIn="templates" value={query} onChange={setQuery} size="md" />
        <ArchivedToggle count={archivedCount} showingArchived={showArchived} onChange={setShowArchived} />
      </div>
      {body}

      <ConfirmDialog
        open={confirm?.kind === "archive"}
        title={t("lifecyclePage.templateCard.archiveTitle", { name: confirm?.template.name ?? "" })}
        confirmLabel={tCommon("actions.archive")}
        onCancelAction={() => setConfirm(null)}
        onConfirmAction={async () => {
          const problem = confirm ? await settle(archiveTemplateAction(confirm.template.id)) : null;
          if (!problem) setConfirm(null);
          return problem;
        }}
      >
        <p>{t("lifecyclePage.templateCard.archiveBody", { count: confirm?.template.ongoingCount ?? 0 })}</p>
      </ConfirmDialog>

      <ConfirmDialog
        open={confirm?.kind === "delete"}
        title={t("lifecyclePage.templateCard.deleteTitle", { name: confirm?.template.name ?? "" })}
        confirmLabel={tCommon("actions.delete")}
        destructive
        onCancelAction={() => setConfirm(null)}
        onConfirmAction={async () => {
          const problem = confirm ? await settle(deleteTemplateAction(confirm.template.id)) : null;
          if (!problem) setConfirm(null);
          return problem;
        }}
      >
        <p>{t("lifecyclePage.templateCard.deleteBody")}</p>
      </ConfirmDialog>
    </div>
  );
};

const TemplatesSkeleton: React.FC = () => (
  <Columns>
    {PROCESS_TYPES.map((type) => (
      <Column key={type} type={type}>
        <div aria-busy="true" className="flex flex-col gap-2.5">
          {[0, 1].map((i) => (
            <div key={i} className="flex flex-col gap-3 rounded-card border border-divider bg-card p-4">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-40" />
            </div>
          ))}
        </div>
      </Column>
    ))}
  </Columns>
);
