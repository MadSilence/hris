"use client";

import { answered } from "@/lib/errors/answered";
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
import { MovingBlock, MovingList } from "@/components/ui/ListMotion";
import { SearchBox } from "@/components/ui/SearchBox";
import { ActionStatus } from "@/components/models/ActionStatus";
import { freeCopyName } from "@/lib/copyName";
import { FORM_CATEGORIES, type FormCategory, type FormSummary } from "@/models/forms";
import { useArchiveWithUndo, useUnarchiveWithUndo } from "@/components/modules/archive";
import { useArchivedView } from "@/components/utils/useViewInAddress";
import { deleteFormAction, duplicateFormAction } from "../actions";
import { useArchivedForms, useForms, useInvalidateForms } from "../hooks";
import { useFormTitle, useQuestionsFirst } from "../shared";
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
  const set = (next: FormCategory | null) => {
    const search = new URLSearchParams(params.toString());
    if (next) search.set("category", next);
    else search.delete("category");
    const text = search.toString();
    router.replace(text ? `${pathname}?${text}` : pathname, { scroll: false });
  };
  return [category, set];
};

type ConfirmKind = "delete" | "duplicate";

/**
 * The company's forms, grouped by category; a card opens the editor. "Archived {n}" switches to the archive alone:
 * one flat grid, still searched and narrowed by the chips.
 */
export function FormsPageContainer() {
  const t = useTranslations("forms");
  const router = useRouter();
  const [category, onCategory] = useCategoryChip();
  const [query, setQuery] = useState("");
  const [showArchived, setShowArchived] = useArchivedView();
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

  const unarchive = useUnarchiveWithUndo({ kind: "FORM_UNARCHIVE", resource: "forms", invalidate });
  const { back } = unarchive;
  const gone = useMemo(() => (archive.data ?? []).filter((f) => !back.has(f.id)), [archive.data, back]);
  const all = useMemo(
    // One on its way back is already among the forms in use, which the server has not moved it to yet.
    () => (showArchived ? gone : [...(data ?? []), ...(archive.data ?? []).filter((f) => back.has(f.id) && !data?.some((d) => d.id === f.id)).map((f) => ({ ...f, archivedAt: null }))]),
    [showArchived, gone, data, archive.data, back],
  );
  const groups = useMemo(() => (showArchived ? [] : groupForms(all, query, category)), [all, query, category, showArchived]);
  const archivedShown = useMemo(() => (showArchived ? archivedForms(all, query, category) : []), [all, query, category, showArchived]);
  const titleOf = useFormTitle();
  const allNames = useMemo(() => [...(active.data ?? []), ...(archive.data ?? [])].map((x) => x.name), [active.data, archive.data]);
  const copyName = (f: FormSummary) => freeCopyName(t("page.copyName", { name: titleOf(f.name) }), allNames);

  const questionsFirst = useQuestionsFirst();
  const archiveNow = useArchiveWithUndo("FORM_ARCHIVE", invalidate);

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
        ? await answered(deleteFormAction(form.id))
        : await answered(duplicateFormAction(form.id));
    setBusy(false);
    if (res.status !== ActionStatus.SUCCESS) {
      setRefusal(res.errorMessage ?? null);
      return;
    }
    closeConfirm();
    await invalidate();
    if (kind === "delete") toast.success(t("page.delete.done", { name: titleOf(form.name) }));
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
      <ArchivedToggle count={archive.data && gone.length} showingArchived={showArchived} onChange={setShowArchived} />
    </div>
  );

  const mayEdit = (f: FormSummary) => (f.usedBy ? canEdit : mayChange(f.createdBy));
  const card = (f: FormSummary) => (
    <FormCard
      key={f.id}
      form={f}
      canEdit={canEdit}
      canChange={mayEdit(f)}
      onOpen={() => router.push(formEditorHref(f.id))}
      // Whoever may not change the form cannot fix it either: they are told in the window.
      onSend={() => (mayEdit(f) ? void questionsFirst.start(f.id, () => setSending(f)) : setSending(f))}
      onDuplicate={() => setConfirm({ kind: "duplicate", form: f })}
      onArchive={() => (f.usedBy ? setInUse({ kind: "archive", form: f }) : void archiveNow({ id: f.id, name: titleOf(f.name) }))}
      onUnarchive={() => void unarchive.start({ id: f.id, name: titleOf(f.name) })}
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
            allArchived={gone.length ? { title: t("page.empty.allArchivedTitle") } : undefined}
            onCreate={() => router.push(newFormHref(category))}
            createLabel={t("addForm")}
            createAccess={{ resource: "FORMS.FORM", action: "EDIT" }}
          />
        )
      ) : showArchived ? (
        <MovingList view={`${query} ${category}`} className="grid max-w-[1360px] grid-cols-[repeat(auto-fill,331px)] gap-3">{archivedShown.map(card)}</MovingList>
      ) : (
        <MovingBlock view={`${query} ${category}`} className="space-y-6">
        {groups.map((group) => (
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
        ))}
        </MovingBlock>
      )}

      <ConfirmActionModal
        isOpen={confirm?.kind === "delete"}
        title={confirm ? t("page.delete.title", { name: titleOf(confirm.form.name) }) : ""}
        description={t(confirm?.form.timesSent ? "page.delete.description" : "page.delete.neverSent")}
        confirmLabel={t("page.delete.confirm")}
        destructive
        isLoading={busy}
        errorMessage={refusal}
        onConfirmAction={confirmed}
        onCancelAction={closeConfirm}
      >
      </ConfirmActionModal>
      <ConfirmActionModal
        isOpen={confirm?.kind === "duplicate"}
        title={confirm ? t("page.duplicate.title", { name: titleOf(confirm.form.name) }) : ""}
        description={confirm ? t("page.duplicate.description", { copy: copyName(confirm.form) }) : ""}
        confirmLabel={t("page.duplicate.confirm")}
        isLoading={busy}
        errorMessage={refusal}
        onConfirmAction={confirmed}
        onCancelAction={closeConfirm}
      />
      {inUse && <FormInUseDialog form={inUse.form} action={inUse.kind} onClose={() => setInUse(null)} />}
      <SendFormDialog
        open={sending !== null}
        onOpenChange={(open) => !open && setSending(null)}
        form={sending ? { id: sending.id, name: sending.name, questionCount: sending.questionCount } : null}
      />
    </div>
  );
}
