"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { toast } from "sonner";
import { Icon } from "@/components/desact/icon";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ListEmptyState } from "@/components/feedback/ListEmptyState";
import { NoResults } from "@/components/feedback/EmptyState";
import { useCanAccess } from "@/components/auth/useAccess";
import { useMayChange } from "@/components/auth/useMayChange";
import { ArchivedToggle } from "@/components/ui/ArchivedToggle";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { FilterChip } from "@/components/ui/FilterChip";
import { SearchBox } from "@/components/ui/SearchBox";
import { ActionStatus } from "@/components/models/ActionStatus";
import { freeCopyName } from "@/lib/copyName";
import { FORM_CATEGORIES, type FormCategory, type FormSummary } from "@/models/forms";
import { ArchiveConsequencesNotice, useArchiveImpact, useRestoreAsking } from "@/components/modules/archive";
import { archiveFormAction, deleteFormAction, duplicateFormAction, unarchiveFormAction } from "../actions";
import { useArchivedForms, useForms, useInvalidateForms } from "../hooks";
import { SendFormDialog } from "../send";
import { FormCard } from "./FormCard";
import { FormInUseDialog } from "./FormInUseDialog";
import { archivedForms, groupForms } from "./groupForms";

export const formEditorHref = (id: string) => `/forms/${id}`;

/** Add form under a picked category chip makes a form of that category. */
export const newFormHref = (category: FormCategory | null) => (category ? `/forms/new?category=${category}` : "/forms/new");

/** The picked chip lives in the address, so the header's Add form reads the same one. */
export const useCategoryChip = (): [FormCategory | null, (next: FormCategory | null) => void] => {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const raw = params.get("category");
  const category = FORM_CATEGORIES.includes(raw as FormCategory) ? (raw as FormCategory) : null;
  const set = (next: FormCategory | null) => router.replace(next ? `${pathname}?category=${next}` : pathname, { scroll: false });
  return [category, set];
};

type ConfirmKind = "delete" | "duplicate" | "archive";

/**
 * The company's forms, grouped by category; a card opens the editor. "Archived {n}" switches to the archive alone:
 * one flat grid, still searched and narrowed by the chips.
 */
export function FormsPageContainer() {
  const t = useTranslations("forms");
  const router = useRouter();
  const [category, onCategory] = useCategoryChip();
  const [query, setQuery] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [inUse, setInUse] = useState<{ kind: "archive" | "delete"; form: FormSummary } | null>(null);
  const [confirm, setConfirm] = useState<{ kind: ConfirmKind; form: FormSummary } | null>(null);
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState<string | null>(null);
  const [sending, setSending] = useState<FormSummary | null>(null);

  const active = useForms();
  const archive = useArchivedForms();
  const { data, isLoading, error, refetch } = showArchived ? archive : active;
  const invalidate = useInvalidateForms();
  const canEdit = useCanAccess("FORMS.FORM", "EDIT");
  const mayChange = useMayChange("FORMS.FORM");

  const all = useMemo(() => data ?? [], [data]);
  const groups = useMemo(() => (showArchived ? [] : groupForms(all, query, category)), [all, query, category, showArchived]);
  const archivedShown = useMemo(() => (showArchived ? archivedForms(all, query, category) : []), [all, query, category, showArchived]);
  const allNames = useMemo(() => [...(active.data ?? []), ...(archive.data ?? [])].map((x) => x.name), [active.data, archive.data]);
  const copyName = (f: FormSummary) => freeCopyName(t("page.copyName", { name: f.name }), allNames);

  const restoreFlow = useRestoreAsking({
    resource: "forms",
    restore: async (id) => {
      const res = await unarchiveFormAction(id);
      if (res.status !== ActionStatus.SUCCESS) return res;
      await invalidate();
      toast.success(t("page.archive.unarchived"));
      return res;
    },
  });
  const impact = useArchiveImpact("forms", confirm?.form.id ?? null, confirm !== null && confirm.kind !== "duplicate");
  const consequences = (
    <ArchiveConsequencesNotice
      automations={impact.data?.automations}
      isLoading={impact.isLoading}
      isError={impact.isError}
    />
  );

  const closeConfirm = () => {
    setConfirm(null);
    setRefusal(null);
  };

  const confirmed = async () => {
    if (!confirm) return;
    setBusy(true);
    const { kind, form } = confirm;
    const res =
      kind === "delete"
        ? await deleteFormAction(form.id)
        : kind === "archive"
          ? await archiveFormAction(form.id)
          : await duplicateFormAction(form.id);
    setBusy(false);
    if (res.status !== ActionStatus.SUCCESS) {
      setRefusal(res.errorMessage ?? null);
      return;
    }
    closeConfirm();
    await invalidate();
    if (kind === "delete") toast.success(t("page.delete.done"));
    else if (kind === "duplicate" && res.data && "id" in res.data) router.push(formEditorHref(res.data.id));
  };

  const chips = (
    <div className="flex items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox searchIn="forms" size="md" value={query} onChange={setQuery} className="mr-1 w-70" />
        <FilterChip selected={category === null} tone="accent" onClick={() => onCategory(null)}>
          {t("page.all")}
        </FilterChip>
        {FORM_CATEGORIES.map((c) => (
          <FilterChip key={c} selected={category === c} tone="accent" onClick={() => onCategory(category === c ? null : c)}>
            {t(`category.${c}`)}
          </FilterChip>
        ))}
      </div>
      <ArchivedToggle count={archive.data?.length ?? 0} showingArchived={showArchived} onChange={setShowArchived} />
    </div>
  );

  const card = (f: FormSummary) => (
    <FormCard
      key={f.id}
      form={f}
      canEdit={canEdit}
      canChange={f.usedBy ? canEdit : mayChange(f.createdBy)}
      onOpen={() => router.push(formEditorHref(f.id))}
      onSend={() => setSending(f)}
      onDuplicate={() => setConfirm({ kind: "duplicate", form: f })}
      onArchive={() => (f.usedBy ? setInUse({ kind: "archive", form: f }) : setConfirm({ kind: "archive", form: f }))}
      onUnarchive={() => void restoreFlow.start(f)}
      onDelete={() => (f.usedBy ? setInUse({ kind: "delete", form: f }) : setConfirm({ kind: "delete", form: f }))}
    />
  );
  const nothingFound = showArchived ? archivedShown.length === 0 : groups.length === 0;

  return (
    <div className="space-y-6">
      {chips}

      {error ? (
        <ErrorState error={error} title={t("page.error")} onRetry={() => void refetch()} />
      ) : isLoading ? (
        <div className="space-y-6" aria-busy="true">
          {[0, 1].map((g) => (
            <div key={g} className="space-y-3">
              <div className="h-5 w-32 shimmer rounded-tag bg-mist" />
              <ul className="grid max-w-[1360px] grid-cols-[repeat(auto-fill,331px)] gap-3">
                {[0, 1, 2, 3].map((i) => (
                  <li key={i} className="flex h-[84px] items-center gap-3 rounded-card border border-divider bg-card px-4">
                    <div className="size-9 shimmer rounded-popover bg-mist" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-3/4 shimmer rounded-tag bg-mist" />
                      <div className="h-3 w-1/2 shimmer rounded-tag bg-mist" />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : nothingFound ? (
        query.trim() ? (
          <NoResults title={t("page.noResults.title", { query: query.trim() })} hint={t("page.noResults.description")} />
        ) : category ? (
          <NoResults
            scene="no-match-s"
            title={t(showArchived ? "page.noResults.categoryArchived" : "page.noResults.category", { category: t(`category.${category}`) })}
            hint=""
          />
        ) : showArchived ? (
          <NoResults title={t("page.noResults.archived")} hint="" />
        ) : (
          <ListEmptyState
            scene="forms"
            title={t("page.empty.title")}
            description={t("page.empty.description")}
            onCreate={() => router.push(newFormHref(category))}
            createLabel={t("addForm")}
            createAccess={{ resource: "FORMS.FORM", action: "EDIT" }}
          />
        )
      ) : showArchived ? (
        <ul className="grid max-w-[1360px] grid-cols-[repeat(auto-fill,331px)] gap-3">{archivedShown.map(card)}</ul>
      ) : (
        groups.map((group) => (
          <section key={group.category ?? "NONE"} className="space-y-3" aria-labelledby={`forms-${group.category ?? "NONE"}`}>
            <div className="flex items-baseline gap-2">
              <h2 id={`forms-${group.category ?? "NONE"}`} className="text-section-title text-primary">
                {group.category ? t(`category.${group.category}`) : t("category.NONE")}
              </h2>
              <span className="text-body text-tertiary tabular-nums">{group.total}</span>
              {group.more && group.category && (
                <button
                  type="button"
                  className="ml-auto inline-flex items-center gap-1 text-body font-medium text-accent hover:underline"
                  onClick={() => onCategory(group.category)}
                >
                  {t("page.allInCategory", { count: group.total })}
                  <Icon icon={ArrowRight01Icon} size="sm" />
                </button>
              )}
            </div>
            <ul className="grid max-w-[1360px] grid-cols-[repeat(auto-fill,331px)] gap-3">
              {group.forms.map(card)}
            </ul>
          </section>
        ))
      )}

      <ConfirmActionModal
        isOpen={confirm?.kind === "delete"}
        title={confirm ? t("page.delete.title", { name: confirm.form.name }) : ""}
        description={t("page.delete.description")}
        cancelLabel={t("page.delete.keep")}
        confirmLabel={t("page.delete.confirm")}
        destructive
        isLoading={busy}
        confirmDisabled={impact.isLoading}
        errorMessage={refusal}
        onConfirmAction={confirmed}
        onCancelAction={closeConfirm}
      >
        {consequences}
      </ConfirmActionModal>
      <ConfirmActionModal
        isOpen={confirm?.kind === "archive"}
        title={confirm ? t("page.archive.title", { name: confirm.form.name }) : ""}
        description={t("page.archive.description")}
        confirmLabel={t("page.archive.action")}
        isLoading={busy}
        confirmDisabled={impact.isLoading}
        errorMessage={refusal}
        onConfirmAction={confirmed}
        onCancelAction={closeConfirm}
      >
        {consequences}
      </ConfirmActionModal>
      <ConfirmActionModal
        isOpen={confirm?.kind === "duplicate"}
        title={confirm ? t("page.duplicate.title", { name: confirm.form.name }) : ""}
        description={confirm ? t("page.duplicate.description", { copy: copyName(confirm.form) }) : ""}
        confirmLabel={t("page.duplicate.confirm")}
        isLoading={busy}
        errorMessage={refusal}
        onConfirmAction={confirmed}
        onCancelAction={closeConfirm}
      />
      {inUse && <FormInUseDialog form={inUse.form} action={inUse.kind} onClose={() => setInUse(null)} />}
      {restoreFlow.dialog}
      <SendFormDialog
        open={sending !== null}
        onOpenChange={(open) => !open && setSending(null)}
        form={sending ? { id: sending.id, name: sending.name, questionCount: sending.questionCount } : null}
      />
    </div>
  );
}
