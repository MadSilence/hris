"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/desact/skeleton";
import { EmptyState, NoResults } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ArchivedToggle } from "@/components/ui/ArchivedToggle";
import { MovingBlock } from "@/components/ui/ListMotion";
import { SearchBox } from "@/components/ui/SearchBox";
import { useCanAccess } from "@/components/auth/useAccess";
import { useArchiveWithUndo, useRestoreAsking } from "@/components/modules/archive";
import { showSuccess } from "@/lib/errors/errorToast";
import { unarchiveTemplateAction } from "@/components/modules/lifecycle/actions/lifecycleActions";
import { useInvalidateLifecycle } from "@/components/modules/lifecycle/hooks";
import {
  DeleteTemplateDialog,
  DuplicateTemplateDialog,
} from "@/components/modules/lifecycle/shared/TemplateDialogs";
import type { TemplateSummary } from "@/models/lifecycle";
import { byType, PROCESS_TYPES } from "./ongoingModel";
import { Column, Columns } from "./OngoingTab";
import { TemplateCard, templateEditorHref, type TemplateMenuItem } from "./TemplateCard";

type Query = { data?: TemplateSummary[]; isLoading: boolean; error: unknown; refetch: () => unknown };

/**
 * Lifecycle › Templates: the company's templates in two columns, searched, with the archived ones apart. Archive,
 * Delete and Duplicate ask first; Delete is offered only for a template no process ever used.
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
  const [confirm, setConfirm] = React.useState<{ kind: "delete" | "duplicate"; template: TemplateSummary } | null>(null);

  const all = React.useMemo(() => templates.data ?? [], [templates.data]);
  const archivedCount = all.filter((tpl) => tpl.archivedAt).length;
  const q = query.trim().toLowerCase();
  const shown = all
    .filter((tpl) => Boolean(tpl.archivedAt) === showArchived)
    .filter((tpl) => !q || tpl.name.toLowerCase().includes(q) || (tpl.description ?? "").toLowerCase().includes(q));
  const columns = byType(shown);
  const nothingStarted = all.every((tpl) => !tpl.ongoingCount && !tpl.finishedCount);
  const toBeginWith = nothingStarted
    ? columns.ONBOARDING.find((tpl) => tpl.readyMade && !tpl.archivedAt)?.id
    : undefined;

  const confirmed = async () => {
    await invalidate();
    setConfirm(null);
  };

  const restoreFlow = useRestoreAsking({
    resource: "lifecycle/templates",
    restore: async (id) => {
      const result = await unarchiveTemplateAction(id);
      await invalidate();
      return result;
    },
  });

  const archive = useArchiveWithUndo("PROCESS_TEMPLATE_ARCHIVE", invalidate);

  const pick = (item: TemplateMenuItem, template: TemplateSummary) => {
    switch (item) {
      case "edit":
        router.push(templateEditorHref(template.id));
        return;
      case "unarchive":
        void restoreFlow.start(template);
        return;
      case "archive":
        void archive(template);
        return;
      case "duplicate":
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
    if (shown.length === 0) {
      // Without a search the list is empty because of the archive switch, and there is no word to quote.
      return q
        ? <NoResults title={tCommon("emptyState.nothingCalled", { query: query.trim() })} />
        : showArchived
          ? <NoResults title={t("lifecyclePage.templateCard.noneArchived")} hint="" />
          : <EmptyState scene="templates" title={t("lifecyclePage.templateCard.allArchived")} description={tCommon("emptyState.allArchived")} />;
    }
    return (
      <MovingBlock view={`${query} ${showArchived}`}>
      <Columns>
        {PROCESS_TYPES.map((type) => (
          <Column key={type} type={type} count={columns[type].length}>
            {columns[type].map((tpl) => (
              <TemplateCard key={tpl.id} template={tpl} can={can} onPick={pick} first={tpl.id === toBeginWith} />
            ))}
          </Column>
        ))}
      </Columns>
      </MovingBlock>
    );
  })();

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <SearchBox searchIn="templates" value={query} onChange={setQuery} size="md" />
        <ArchivedToggle count={archivedCount} showingArchived={showArchived} onChange={setShowArchived} />
      </div>
      {body}

      {restoreFlow.dialog}
      <DuplicateTemplateDialog
        open={confirm?.kind === "duplicate"}
        template={confirm?.template ?? null}
        onCancelAction={() => setConfirm(null)}
        onDoneAction={async (copyId) => {
          await confirmed();
          showSuccess(t("lifecyclePage.templateCard.duplicated"));
          router.push(templateEditorHref(copyId));
        }}
      />
      <DeleteTemplateDialog
        open={confirm?.kind === "delete"}
        template={confirm?.template ?? null}
        onCancelAction={() => setConfirm(null)}
        onDoneAction={confirmed}
      />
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
