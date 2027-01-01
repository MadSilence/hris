"use client";

import { useSaveAgain } from "@/components/hooks/useSaveAgain";
import { answered, isNotReached } from "@/lib/errors/answered";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Archive02Icon, ArchiveArrowUpIcon, Copy01Icon, Delete02Icon, Link01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { NodRing } from "@/components/desact/nod";
import { Button } from "@/components/desact/button";
import { Input } from "@/components/desact/input";
import { Skeleton } from "@/components/desact/skeleton";
import { cn } from "@/lib/cn";
import BackLink from "@/components/layout/BackLink/BackLink";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { ForbiddenError } from "@/components/clients/exceptions";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal/ConfirmCancelModal";
import { RowAction, RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useCanAccess } from "@/components/auth/useAccess";
import { ActionStatus } from "@/components/models/ActionStatus";
import { fallbackErrorMessage } from "@/lib/errors/errorMessages";
import { showSuccess } from "@/lib/errors/errorToast";
import { showUndoToast } from "@/lib/feedback/undoToast";
import { useUnsavedChangesGuard } from "@/components/hooks/useUnsavedChangesGuard";
import {
  saveTemplateAction,
  unarchiveTemplateAction,
} from "@/components/modules/lifecycle/actions/lifecycleActions";
import { useInvalidateLifecycle, useLifecycleTemplate } from "@/components/modules/lifecycle/hooks";
import { useArchiveWithUndo, useRestoreAsking } from "@/components/modules/archive";
import { DeleteTemplateDialog, DuplicateTemplateDialog } from "@/components/modules/lifecycle/shared/TemplateDialogs";
import type { Phase } from "@/components/modules/lifecycle/shared/phaseGrid";
import { FormPlaceContext } from "@/components/modules/forms/shared";
import { displayName } from "@/models/user/personName";
import { EMPTY_PAGE, LinkPageWindow } from "@/components/modules/lifecycle/linkPage";
import type { EditableTaskKind, LinkPagePerson, ProcessType } from "@/models/lifecycle";
import {
  assigneeOfLane,
  deriveLanes,
  draftFromTemplate,
  draftProblems,
  draftToWrite,
  laneIdOf,
  newItemKey,
  removeItem,
  sameDraft,
  sameLinkPage,
  type DraftItem,
  type Lane,
  type TemplateDraft,
} from "./draft";
import { useSignableTemplates } from "./useSignableTemplates";
import { useUnreadyForms } from "./useUnreadyForms";
import { draftReasonOf, firstDayOf, moveTask, type DropTarget } from "./editorModel";
import { TemplateGrid } from "./TemplateGrid";
import { templateEditorHref } from "../../page/TemplateCard";
import { AddTaskWindow } from "./AddTaskWindow";
import { TaskWindow } from "./TaskWindow";
import { DraftsMenu, type DraftEntry } from "./DraftsMenu";

/** How long the editor waits after the last change before it saves: long enough not to save every keystroke. */
const AUTOSAVE_DELAY_MS = 800;

type SaveState = "saved" | "saving" | "blocked" | "failed";

export const TEMPLATES_HREF = "/processes?tab=templates";

/** A task taken out of the list, and where it stood — what its Undo puts back. */
type Taken = { item: DraftItem; index: number; waitedOnBy: string[] };

const putBack = (items: DraftItem[], taken: Taken): DraftItem[] => {
  const rest = items.filter((i) => i.key !== taken.item.key).map((i) =>
    taken.waitedOnBy.includes(i.key) && !i.waitsFor.includes(taken.item.key) ? { ...i, waitsFor: [...i.waitsFor, taken.item.key] } : i);
  const at = Math.min(taken.index, rest.length);
  return [...rest.slice(0, at), taken.item, ...rest.slice(at)];
};

const take = (items: DraftItem[], key: string): Taken | null => {
  const index = items.findIndex((i) => i.key === key);
  if (index < 0) return null;
  return { item: items[index], index, waitedOnBy: items.filter((i) => i.waitsFor.includes(key)).map((i) => i.key) };
};

/**
 * One template as rows of people by phases. The draft saves itself after each change; an unfinished task saves as a
 * draft task, and only what the server would refuse outright (no name, a Sign task out of the person's row) waits.
 */
export function TemplateEditor({ templateId }: { templateId: string }) {
  const t = useTranslations("lifecycle");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const canEdit = useCanAccess("PEOPLE.LIFECYCLE_TEMPLATES", "EDIT");
  const canManage = useCanAccess("PEOPLE.LIFECYCLE_TEMPLATES", "MANAGE");
  const { data: template, isLoading, error, refetch } = useLifecycleTemplate(templateId);
  const invalidate = useInvalidateLifecycle();

  const [baseline, setBaselineShown] = useState<TemplateDraft | null>(null);
  const baselineRef = useRef(baseline);
  const setBaseline = useCallback((next: TemplateDraft | null) => {
    baselineRef.current = next;
    setBaselineShown(next);
  }, []);
  const [draft, setDraft] = useState<TemplateDraft | null>(null);
  const draftRef = useRef(draft);
  draftRef.current = draft;
  const version = useRef<number | undefined>(undefined);
  const [extraLanes, setExtraLanes] = useState<Lane[]>([]);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [adding, setAdding] = useState<{ laneId: string; phase: Phase } | null>(null);
  const [confirmDuplicate, setConfirmDuplicate] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [linkPageOpen, setLinkPageOpen] = useState(false);
  // Those the page names, kept for somebody picked here: the draft holds only their ids.
  const [linkPeople, setLinkPeople] = useState<LinkPagePerson[] | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [notReached, setNotReached] = useState(false);
  const running = useRef<Promise<boolean> | null>(null);
  const signable = useSignableTemplates(Boolean(draft?.items.some((i) => i.kind === "SIGN")));
  const unreadyForms = useUnreadyForms(Boolean(draft?.items.some((i) => i.kind === "QUESTIONNAIRE")));

  // The draft starts from the template once, and again only after an archive or an unarchive changes it.
  useEffect(() => {
    if (!template || baseline) return;
    const loaded = draftFromTemplate(template);
    setBaseline(loaded);
    version.current = template.version;
    setDraft(loaded);
  }, [template, baseline, setBaseline]);

  const type: ProcessType = template?.type ?? "ONBOARDING";
  const archived = Boolean(template?.archivedAt);
  const readOnly = !canEdit || archived;
  const dirty = Boolean(draft && baseline && !sameDraft(draft, baseline));
  const guard = useUnsavedChangesGuard(dirty);

  const items = useMemo(() => draft?.items ?? [], [draft]);
  const lanes = useMemo(() => deriveLanes(items, t, extraLanes, type), [items, t, extraLanes, type]);
  const laneById = useCallback((id: string) => lanes.find((l) => l.id === id) ?? lanes[0], [lanes]);
  const opened = items.find((i) => i.key === openKey) ?? null;

  const setItems = useCallback((fn: (items: DraftItem[]) => DraftItem[]) => {
    setDraft((d) => (d ? { ...d, items: fn(d.items) } : d));
  }, []);

  const patchItem = useCallback((key: string, patch: Partial<DraftItem>) => {
    setItems((list) => list.map((i) => (i.key === key ? { ...i, ...patch } : i)));
  }, [setItems]);

  const move = useCallback((key: string, target: DropTarget) => {
    const taken = take(items, key);
    if (!taken) return;
    const next = moveTask(items, type, key, target);
    if (next === items) return;
    setItems(() => next);
    showUndoToast({ message: t("templateEditor.moved"), onUndo: () => setItems((list) => putBack(list, taken)) });
  }, [items, type, setItems, t]);

  const deleteTask = useCallback((key: string) => {
    const taken = take(items, key);
    if (!taken) return;
    setOpenKey(null);
    setItems((list) => removeItem(list, key));
    showUndoToast({ message: t("templateEditor.deleted"), onUndo: () => setItems((list) => putBack(list, taken)) });
  }, [items, setItems, t]);

  const addTask = useCallback((laneId: string, phase: Phase, title: string, kind: EditableTaskKind) => {
    // A Sign task is always the person's own, whichever row it was added in.
    const lane = kind === "SIGN" ? laneById("TARGET") : laneById(laneId);
    const item: DraftItem = {
      key: newItemKey(),
      kind,
      title,
      description: "",
      ...firstDayOf(phase),
      ...assigneeOfLane(lane),
      attributeIds: [],
      categoryId: null,
      materials: [],
      formId: null,
      templateId: null,
      waitsFor: [],
    };
    setItems((list) => [...list, item]);
    setAdding(null);
    setOpenKey(item.key);
  }, [laneById, setItems]);

  /**
   * Sends what is not on the server yet; true once it holds it. One at a time: a save asked for while another runs
   * waits, then sends what is left. The draft is not replaced by the answer: the template gives
   * its items new ids on every save, and swapping them in would close the task window under the reader's cursor.
   */
  const save = useCallback(async (): Promise<boolean> => {
    while (running.current) await running.current;
    const sent = draftRef.current;
    const before = baselineRef.current;
    if (!sent || !before || sameDraft(sent, before)) return true;
    // Refused outright: the page already says why.
    if (draftProblems(sent, t).length) return false;
    const work = (async (): Promise<boolean> => {
      setSaveState("saving");
      const res = await answered(saveTemplateAction({
        id: templateId,
        body: {
          ...draftToWrite(type, sent, version.current),
          // Sent only when it changed: a page naming somebody who has left must not hold back a save of the tasks.
          ...(sent.linkPage && !sameLinkPage(sent, before) ? { linkPage: sent.linkPage } : {}),
        },
      }));
      if (res.status !== ActionStatus.SUCCESS || !res.data) {
        setSaveState("failed");
        setSaveError(res.errorMessage ?? fallbackErrorMessage());
        setNotReached(isNotReached(res));
        return false;
      }
      setNotReached(false);
      setBaseline(sent);
      version.current = res.data.version;
      setSaveError(null);
      setSaveState("saved");
      await invalidate();
      return true;
    })();
    running.current = work;
    try {
      return await work;
    } finally {
      running.current = null;
    }
  }, [templateId, type, invalidate, setBaseline, t]);

  // Saves itself a moment after the last change. What the server would refuse waits, saying why; a refused save is
  // tried again on the next change, one that never got there on its own as well.
  useEffect(() => {
    if (!draft || !baseline || readOnly || sameDraft(draft, baseline)) return;
    const problems = draftProblems(draft, t);
    if (problems.length) {
      setSaveState("blocked");
      setSaveError(problems.join(" "));
      return;
    }
    setSaveState((state) => (state === "blocked" ? "saved" : state));
    const timer = setTimeout(() => void save(), AUTOSAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [draft, baseline, readOnly, save, t]);
  useSaveAgain(notReached && !readOnly, save);

  const reload = async () => {
    setBaseline(null);
    await invalidate();
  };

  const archiveAgain = useArchiveWithUndo("PROCESS_TEMPLATE_ARCHIVE", reload);
  const restoreFlow = useRestoreAsking({
    resource: "lifecycle/templates",
    undo: archiveAgain,
    restore: async (id) => {
      const result = await unarchiveTemplateAction(id);
      if (result.status === ActionStatus.SUCCESS) await reload();
      return result;
    },
  });

  const holdArchive = useArchiveWithUndo("PROCESS_TEMPLATE_ARCHIVE", invalidate);
  const archive = async () => {
    // What was typed in the last moment is saved first; one that cannot be saved keeps the editor open, saying why.
    if (!readOnly && !(await save())) return;
    if (draft && (await holdArchive({ id: templateId, name: draft.name }))) router.push(TEMPLATES_HREF);
  };

  const back = <BackLink parent={{ href: TEMPLATES_HREF, label: t("templateEditor.back") }} />;

  if (error instanceof ForbiddenError) return <AccessDenied />;
  if (error) {
    return (
      <div className="flex flex-col gap-5">
        {back}
        <ErrorState error={error} title={t("templateEditor.errorTitle")} message={t("templateEditor.errorBody")} onRetry={() => void refetch()} />
      </div>
    );
  }
  if (isLoading || !draft || !template) {
    return (
      <div className="flex flex-col gap-5" aria-busy="true">
        {back}
        <Skeleton className="h-10 w-80" />
        <Skeleton className="h-[420px] w-full rounded-popover" />
      </div>
    );
  }

  const drafts: DraftEntry[] = items.flatMap((i) => {
    const reason = draftReasonOf(i, signable, unreadyForms);
    return reason
      ? [{ key: i.key, title: i.title.trim() || t("templateEditor.untitled"), person: laneById(laneIdOf(i)).label, reason }]
      : [];
  });
  const addingLane = adding ? laneById(adding.laneId) : null;
  const shownState: SaveState = dirty && saveState === "saved" ? "saving" : saveState;

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <header className="flex flex-col gap-1.5">
        {back}
        <div className="flex flex-wrap items-center gap-3">
          <Input
            aria-label={t("templateEditor.templateName")}
            value={draft.name}
            disabled={readOnly}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            className="-ml-2 h-11 w-auto max-w-xl border-transparent bg-transparent px-2 text-page-title-lg text-primary shadow-none [field-sizing:content] hover:border-divider focus-visible:border-field"
          />
          <span className={cn("inline-flex items-center gap-1.5 text-label font-medium", type === "OFFBOARDING" ? "text-status-pending-text" : "text-status-approved-text")}>
            <span aria-hidden className={cn("size-1.5 rounded-pill", type === "OFFBOARDING" ? "bg-process-offboarding" : "bg-process-onboarding")} />
            {t(`processType.${type}`)}
          </span>
          {archived && <StatusBadge status="archived" />}
          {canManage && (
            <RowActionsMenu label={t("templateEditor.moreActions")} align="start">
              <RowAction icon={<Icon icon={Copy01Icon} size="sm" className="text-tertiary" />} onClick={() => { setConfirmDuplicate(true); }}>
                {tCommon("actions.duplicate")}
              </RowAction>
              {!archived && (
                <RowAction icon={<Icon icon={Archive02Icon} size="sm" className="text-tertiary" />}
                  onClick={() => void archive()}>
                  {tCommon("actions.archive")}
                </RowAction>
              )}
              {template.deletable && (
                <RowActionDestructive icon={<Icon icon={Delete02Icon} size="sm" />}
                  onClick={() => { setConfirmDelete(true); }}>
                  {tCommon("actions.delete")}
                </RowActionDestructive>
              )}
            </RowActionsMenu>
          )}
          <span className="flex-1" />
          {!readOnly && <DraftsMenu drafts={drafts} onOpenAction={setOpenKey} />}
          {!readOnly && <SaveStatus state={shownState} />}
          {!readOnly && type === "ONBOARDING" && (
            <Button type="button" variant="secondary" onClick={() => setLinkPageOpen(true)}>
              <Icon icon={Link01Icon} size="sm" />
              {t("linkPage.title")}
            </Button>
          )}
          {archived && canManage && (
            <Button type="button" variant="secondary" size="sm" className="gap-1.5" disabled={restoreFlow.isPending}
              onClick={() => void restoreFlow.start({ id: templateId, name: draft.name })}>
              <Icon icon={ArchiveArrowUpIcon} size="sm" />
              {t("templateEditor.unarchive")}
            </Button>
          )}
        </div>
      </header>

      {archived && <p className="text-body text-tertiary">{t("templateEditor.archivedNote")}</p>}
      {(saveState === "failed" || saveState === "blocked") && saveError && <FormError message={saveError} />}

      <TemplateGrid
        type={type}
        items={items}
        signable={signable}
        unreadyForms={unreadyForms}
        lanes={lanes}
        readOnly={readOnly}
        onOpenAction={setOpenKey}
        onAddAction={(laneId, phase) => setAdding({ laneId, phase })}
        onMoveAction={move}
        onAddPersonAction={(u) => {
          const label = displayName(u) || u.email || t("canvas.namedPerson");
          setExtraLanes((l) => [...l, { id: `USER:${u.id}`, assigneeKind: "SPECIFIC_USER", userId: u.id, label, problem: null }]);
        }}
      />

      {items.length === 0 && (
        <EmptyState compact scene="tasks" title={t("templateEditor.emptyTitle")} description={readOnly ? "" : t("templateEditor.emptyBody")} />
      )}

      <AddTaskWindow
        open={adding !== null}
        where={addingLane && adding ? t("templateEditor.addWhere", { person: addingLane.label, phase: t(`phases.${adding.phase}`) }) : ""}
        onAddAction={({ title, kind }) => { if (adding) addTask(adding.laneId, adding.phase, title, kind); }}
        onCancelAction={() => setAdding(null)}
      />

      <FormPlaceContext.Provider value={`TEMPLATE:${templateId}`}>
        <TaskWindow
          item={opened}
          items={items}
          type={type}
          readOnly={readOnly}
          onChangeAction={(patch) => { if (opened) patchItem(opened.key, patch); }}
          onDeleteAction={() => { if (opened) deleteTask(opened.key); }}
          onCloseAction={() => setOpenKey(null)}
        />
      </FormPlaceContext.Provider>

      {linkPageOpen && (
        <LinkPageWindow
          of={{ kind: "template", value: { page: draft.linkPage ?? EMPTY_PAGE, people: linkPeople ?? template.linkPage?.people ?? [] } }}
          onDone={async (linkPage, people) => {
            setLinkPeople(people);
            setDraft((d) => (d ? { ...d, linkPage } : d));
            return null;
          }}
          onClose={() => setLinkPageOpen(false)}
        />
      )}

      {restoreFlow.dialog}
      <DuplicateTemplateDialog
        open={confirmDuplicate}
        template={{ id: templateId, name: draft.name }}
        onCancelAction={() => setConfirmDuplicate(false)}
        onDoneAction={async (copyId) => {
          setConfirmDuplicate(false);
          await invalidate();
          showSuccess(t("templateEditor.duplicated"));
          router.push(templateEditorHref(copyId));
        }}
      />
      <DeleteTemplateDialog
        open={confirmDelete}
        template={{ id: templateId, name: draft.name, ongoingCount: 0 }}
        onCancelAction={() => setConfirmDelete(false)}
        onDoneAction={async () => {
          setConfirmDelete(false);
          await invalidate();
          router.push(TEMPLATES_HREF);
        }}
      />

      <ConfirmCancelModal
        isOpen={guard.pendingHref !== null}
        title={t("editor.leaveTitle")}
        description={saveError ? t("editor.leaveFailed", { error: saveError }) : t("editor.leaveSaving")}
        cancelText={tCommon("actions.keepEditing")}
        confirmText={t("editor.leave")}
        onCancelAction={guard.stay}
        onConfirmAction={() => guard.leave()}
      />
    </div>
  );
}

/** Saved, saving, or not — a quiet line in place of a Save button. */
function SaveStatus({ state }: { state: SaveState }) {
  const t = useTranslations("lifecycle");
  const tCommon = useTranslations("common");
  if (state === "saving") {
    return (
      <span className="flex items-center gap-1.5 text-label text-tertiary" role="status">
        <NodRing size="sm" label="" />
        {tCommon("actions.saving")}
      </span>
    );
  }
  if (state === "saved") {
    return (
      <span className="flex items-center gap-1.5 text-label text-tertiary" role="status">
        <Icon icon={Tick02Icon} size="sm" />
        {t("templateEditor.saved")}
      </span>
    );
  }
  return <span className="text-label text-status-pending-text" role="status">{t("templateEditor.notSaved")}</span>;
}
