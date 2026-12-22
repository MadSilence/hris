"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/desact/button";
import { InlineAlert } from "@/components/desact/alert";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { NotFoundError } from "@/components/clients/exceptions";
import { useCanAccess } from "@/components/auth/useAccess";
import { useMayChange } from "@/components/auth/useMayChange";
import { useAppFrame } from "@/components/layout/AppFrame";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useRestoreAsking } from "@/components/modules/archive";
import { createFormAction, unarchiveFormAction, updateFormAction } from "@/components/modules/forms/actions";
import { formsQueryKeys, useForm, useProfileFields } from "@/components/modules/forms/hooks";
import { announceNewForm, formTint, PICK_FOR, takeFormDraft } from "@/components/modules/forms/shared";
import { SendFormDialog } from "@/components/modules/forms/send";
import { showActionError } from "@/lib/errors/errorToast";
import { showUndoToast } from "@/lib/feedback/undoToast";
import type { FormQuestion, QuestionType } from "@/models/forms";
import {
  backHref,
  categoryOf,
  draftOf,
  duplicateQuestion,
  emptyDraft,
  handedDraft,
  insertQuestion,
  LIMITS,
  moveQuestion,
  newQuestion,
  removeQuestion,
  restoreQuestion,
  sameDraft,
  toWrite,
  type Draft,
} from "./editorModel";
import { FormEditorHeader, FormEditorHeaderSkeleton, type SaveState } from "./FormEditorHeader";
import { FormHeadCard } from "./FormHeadCard";
import { CARD, FoldedQuestionCard, OpenQuestionCard } from "./QuestionCard";
import { QuestionList } from "./QuestionList";
import { AddQuestionButton, TypeGrid } from "./TypeGrid";

const CONFLICT = "E00409";
const AUTOSAVE_MS = 800;

const COLUMN = "mx-auto flex w-full max-w-198 flex-col gap-3 px-4 pt-8 pb-24";

function TintedPage({ colour, children }: { colour: string | null; children: ReactNode }) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto" style={{ background: formTint(colour) }}>
      <div className={COLUMN}>{children}</div>
    </div>
  );
}

function EditorSkeleton() {
  return (
    <>
      <div className={`${CARD} overflow-hidden border-divider`} aria-busy="true">
        <Skeleton className="h-30 w-full rounded-none" />
        <div className="flex flex-col gap-3 px-7 pt-4 pb-6">
          <Skeleton className="h-9 w-80" />
          <Skeleton className="h-5 w-96 max-w-full" />
        </div>
      </div>
      {[0, 1].map((i) => (
        <div key={i} className={`${CARD} flex flex-col gap-3 border-divider p-6`}>
          <Skeleton className="h-5 w-72" />
          <Skeleton className="h-10 w-full" />
        </div>
      ))}
    </>
  );
}

/**
 * The form editor. What is typed is saved by itself shortly after the typing stops; a new form is created on its
 * first real change, and the address then names it without remounting the page.
 */
export function FormEditorContainer({ formId: initialId }: { formId: string | null }) {
  useAppFrame("full");
  const t = useTranslations("formsEditor");
  const tForms = useTranslations("forms");
  const router = useRouter();
  const params = useSearchParams();
  const queryClient = useQueryClient();
  const edits = useCanAccess("FORMS.FORM", "EDIT");
  const mayChange = useMayChange("FORMS.FORM");
  const form = useForm(initialId);
  // A flow's or a template's own copy belongs to that place, so to whoever may edit forms.
  const canEdit = form.data && !form.data.usedBy ? mayChange(form.data.createdBy) : edits;
  const fields = useProfileFields(canEdit);
  // Read once: the address is rewritten after the first save.
  const [opened] = useState(() => {
    const handed = params.get("draft");
    return {
      back: backHref(params.get("back")),
      category: categoryOf(params.get("category")),
      fromChat: params.get("from") === "chat",
      pickFor: params.get(PICK_FOR),
      handed: !initialId && handed ? takeFormDraft(handed) : null,
    };
  });

  const [draft, setDraft] = useState<Draft | null>(() =>
    initialId ? null : opened.handed ? handedDraft(opened.handed, opened.category) : emptyDraft(opened.category),
  );
  const [persisted, setPersisted] = useState<Draft | null>(draft);
  const [formId, setFormId] = useState<string | null>(initialId);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [sendOpen, setSendOpen] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const titleRef = useRef<HTMLTextAreaElement>(null);

  const draftRef = useRef(draft);
  draftRef.current = draft;
  const persistedRef = useRef(persisted);
  const idRef = useRef(formId);
  const versionRef = useRef<number | null>(null);
  const inFlight = useRef<Promise<boolean> | null>(null);
  const [archived, setArchived] = useState(false);

  // The server's copy is taken once; a later refetch would overwrite what is being typed.
  useEffect(() => {
    if (draft || !form.data) return;
    const loaded = draftOf(form.data);
    versionRef.current = form.data.version;
    persistedRef.current = loaded;
    setPersisted(loaded);
    setDraft(loaded);
    setArchived(form.data.archivedAt !== null);
  }, [draft, form.data]);

  const restoreFlow = useRestoreAsking({
    resource: "forms",
    restore: async (id) => {
      const res = await unarchiveFormAction(id);
      if (res.status !== ActionStatus.SUCCESS) return res;
      setArchived(false);
      void queryClient.invalidateQueries({ queryKey: formsQueryKeys.root });
      toast.success(tForms("page.archive.unarchived"));
      return res;
    },
  });

  /**
   * Sends what is on screen and not yet on the server; true once the server holds it. One at a time: a save asked for
   * while another runs waits, then sends what is left. `create` saves a new form even untouched.
   */
  const saveNow = async (create = false): Promise<boolean> => {
    while (inFlight.current) await inFlight.current;
    const work = (async (): Promise<boolean> => {
      const current = draftRef.current;
      if (!current) return false;
      const id = idRef.current;
      if (sameDraft(current, persistedRef.current) && (id || !create)) return true;
      setSaving(true);
      try {
        const result = id
          ? await updateFormAction({ id, write: toWrite(current, versionRef.current) })
          : await createFormAction(toWrite(current, null));
        if (result.status !== ActionStatus.SUCCESS || !result.data) {
          // Saving again would only be refused again: the editor keeps what is typed and says so.
          if (result.code === CONFLICT) setConflict(true);
          else {
            showActionError(result);
            setFailed(true);
          }
          return false;
        }
        const saved = result.data;
        versionRef.current = saved.version;
        if (!id) {
          idRef.current = saved.id;
          setFormId(saved.id);
          window.history.replaceState(null, "", `/forms/${saved.id}${window.location.search}`);
          // A flow step or a task opened this tab for a new form: it picks this one.
          if (opened.pickFor) announceNewForm(opened.pickFor, saved.id);
        }
        persistedRef.current = current;
        setPersisted(current);
        queryClient.setQueryData(formsQueryKeys.one(saved.id), saved);
        void queryClient.invalidateQueries({ queryKey: formsQueryKeys.list });
        return true;
      } finally {
        setSaving(false);
      }
    })();
    inFlight.current = work;
    try {
      return await work;
    } finally {
      if (inFlight.current === work) inFlight.current = null;
    }
  };
  const saveRef = useRef(saveNow);
  saveRef.current = saveNow;

  const dirty = draft !== null && !sameDraft(draft, persisted);
  // A drafted form is not the company's until it is saved: nothing goes to the server on its own before then.
  const held = opened.handed !== null && formId === null;
  useEffect(() => setFailed(false), [draft]);
  useEffect(() => {
    if (!canEdit || held || conflict || failed || !dirty) return;
    const timer = window.setTimeout(() => void saveRef.current(), AUTOSAVE_MS);
    return () => window.clearTimeout(timer);
  }, [draft, dirty, canEdit, held, conflict, failed]);

  // Closing the tab with a change still on its way asks first.
  useEffect(() => {
    if (!canEdit || !(dirty || saving)) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [canEdit, dirty, saving]);

  const patch = useCallback((change: Partial<Draft>) => {
    setDraft((d) => (d ? { ...d, ...change } : d));
    if (change.name !== undefined) setNameError(null);
  }, []);
  const updateQuestions = useCallback((change: (questions: FormQuestion[]) => FormQuestion[]) => {
    setDraft((d) => (d ? { ...d, questions: change(d.questions) } : d));
  }, []);

  /** Leaves once what is typed is on the server; a save that fails keeps the reader here, with the card saying why. */
  const leaveTo = async (href: () => string | null, create = false) => {
    setLeaving(true);
    try {
      const ok = !canEdit || (await saveRef.current(create)) || conflict;
      const target = href();
      if (ok && target) router.push(target);
    } finally {
      setLeaving(false);
    }
  };

  const send = async () => {
    if (!draft) return;
    if (!draft.name.trim()) {
      setNameError(t("head.nameNeeded"));
      titleRef.current?.focus();
      return;
    }
    setLeaving(true);
    try {
      if (await saveRef.current(true)) setSendOpen(true);
    } finally {
      setLeaving(false);
    }
  };

  const add = (type: QuestionType) => {
    const q = newQuestion(type);
    updateQuestions((qs) => insertQuestion(qs, q));
    setOpenId(q.id);
    setFocusId(q.id);
    setAdding(false);
  };

  const duplicate = (id: string) => {
    const current = draftRef.current;
    if (!current || current.questions.length >= LIMITS.questions) return;
    const { questions, copyId } = duplicateQuestion(current.questions, id);
    setDraft({ ...current, questions });
    setOpenId(copyId);
    setFocusId(copyId);
  };

  const remove = (id: string) => {
    const current = draftRef.current;
    if (!current) return;
    const { questions, removed } = removeQuestion(current.questions, id);
    if (!removed) return;
    setDraft({ ...current, questions });
    if (openId === id) setOpenId(null);
    showUndoToast({ message: t("question.deleted"), onUndo: () => updateQuestions((qs) => restoreQuestion(qs, removed)) });
  };

  const back = () => void leaveTo(() => opened.back);

  if (!draft) {
    const failedToLoad = Boolean(form.error);
    return (
      <div className="flex h-full min-h-0 flex-col">
        <FormEditorHeaderSkeleton onBack={() => router.push(opened.back)} loading={!failedToLoad} />
        <TintedPage colour={null}>
          {failedToLoad ? (
            <ErrorState
              error={form.error}
              title={form.error instanceof NotFoundError ? undefined : t("error.title")}
              message={form.error instanceof NotFoundError ? undefined : t("error.description")}
              onRetry={() => void form.refetch()}
            />
          ) : (
            <EditorSkeleton />
          )}
        </TintedPage>
      </div>
    );
  }

  const saveState: SaveState | null = !canEdit
    ? null
    : held && !saving && !failed
      ? "unsaved"
      : conflict || failed
      ? "notSaved"
      : dirty || saving
        ? "saving"
        : "saved";
  const questions = draft.questions;
  const full = questions.length >= LIMITS.questions;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <FormEditorHeader
        name={draft.name}
        colour={draft.colour}
        icon={draft.icon}
        category={draft.category}
        archived={archived}
        onCategory={(category) => patch({ category })}
        onUnarchive={() => {
          if (idRef.current) void restoreFlow.start({ id: idRef.current, name: draft.name });
        }}
        saveState={saveState}
        canEdit={canEdit}
        busy={leaving}
        onBack={back}
        onRetry={() => {
          setFailed(false);
          void saveRef.current();
        }}
        onPreview={() => void leaveTo(() => (idRef.current ? `/forms/${idRef.current}/preview` : null), true)}
        onSend={() => void send()}
        onSave={() => void saveRef.current(true)}
        fromChat={opened.fromChat}
      />
      <TintedPage colour={draft.colour}>
        {conflict && (
          <InlineAlert
            tone="pending"
            title={t("conflict.title")}
            action={
              <Button type="button" variant="secondary" size="sm" onClick={() => window.location.reload()}>
                {t("conflict.reload")}
              </Button>
            }
          >
            {t("conflict.body")}
          </InlineAlert>
        )}
        {canEdit && !conflict && (form.data?.timesSent ?? 0) > 0 && (
          <InlineAlert tone="info">{t("sentAlready")}</InlineAlert>
        )}
        <FormHeadCard draft={draft} readOnly={!canEdit} nameError={nameError} titleRef={titleRef} onChange={patch} />

        {questions.length === 0 && canEdit ? (
          <TypeGrid first onPick={add} />
        ) : !canEdit ? (
          questions.map((q) => <FoldedQuestionCard key={q.id} question={q} questions={questions} />)
        ) : (
          <QuestionList
            questions={questions}
            onMove={(from, to) => updateQuestions((qs) => moveQuestion(qs, from, to))}
            renderCard={(q, handle, dragging) =>
              q.id === openId ? (
                <OpenQuestionCard
                  question={q}
                  questions={questions}
                  handle={handle}
                  dragging={dragging}
                  fields={fields.data}
                  focusOnMount={focusId === q.id}
                  update={updateQuestions}
                  onDuplicate={() => duplicate(q.id)}
                  onDelete={() => remove(q.id)}
                />
              ) : (
                <FoldedQuestionCard
                  question={q}
                  questions={questions}
                  handle={handle}
                  dragging={dragging}
                  onOpen={() => {
                    setOpenId(q.id);
                    setFocusId(null);
                  }}
                />
              )
            }
          />
        )}

        {canEdit && questions.length > 0 && !full &&
          (adding ? <TypeGrid first={false} onPick={add} onClose={() => setAdding(false)} /> : <AddQuestionButton onClick={() => setAdding(true)} />)}
      </TintedPage>
      {restoreFlow.dialog}
      {formId && (
        <SendFormDialog
          open={sendOpen}
          onOpenChange={setSendOpen}
          form={{ id: formId, name: draft.name.trim(), questionCount: questions.length }}
        />
      )}
    </div>
  );
}
