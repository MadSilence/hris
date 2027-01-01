"use client";

import { useSaveAgain } from "@/components/hooks/useSaveAgain";
import { answered, isNotReached } from "@/lib/errors/answered";
import { isSavedElsewhere } from "@/lib/errors/savedElsewhere";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/desact/button";
import { InlineAlert } from "@/components/desact/alert";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useCanAccess } from "@/components/auth/useAccess";
import { useMayChange } from "@/components/auth/useMayChange";
import { useAppFrame } from "@/components/layout/AppFrame";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useUnarchiveWithUndo } from "@/components/modules/archive";
import { createFormAction, updateFormAction } from "@/components/modules/forms/actions";
import { useForm, useProfileFields } from "@/components/modules/forms/hooks";
import { savingKeys } from "@/lib/editorRead";
import { saveOnItsWay } from "@/lib/feedback/savesOnTheirWay";
import { formsQueryKeys } from "@/lib/queryKeys/forms";
import { announceNewForm, asksForEmptyQuestions, emptyQuestions, formTint, PICK_FOR, takeFormDraft } from "@/components/modules/forms/shared";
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
      showEmpty: asksForEmptyQuestions(params),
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
  /** The last save never got there, so it is tried again without waiting for the next change. */
  const [notReached, setNotReached] = useState(false);
  const notReachedRef = useRef(false);
  const [conflict, setConflict] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [sendOpen, setSendOpen] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  /** The questions Send found with no text. */
  const [unsaid, setUnsaid] = useState<readonly string[]>([]);
  const titleRef = useRef<HTMLTextAreaElement>(null);

  const draftRef = useRef(draft);
  draftRef.current = draft;
  const persistedRef = useRef(persisted);
  const idRef = useRef(formId);
  const versionRef = useRef<number | null>(null);
  const inFlight = useRef<Promise<boolean> | null>(null);
  const gone = useRef(false);

  // The server's copy is taken once; a later refetch would overwrite what is being typed.
  useEffect(() => {
    if (draft || !form.data) return;
    const loaded = draftOf(form.data);
    versionRef.current = form.data.version;
    persistedRef.current = loaded;
    setPersisted(loaded);
    setDraft(loaded);
    if (opened.showEmpty) setUnsaid(emptyQuestions(loaded.questions));
  }, [draft, form.data, opened.showEmpty]);

  // A question loses its mark once it has text, and does not take it back when that is cleared again.
  useEffect(() => {
    if (!draft) return;
    const still = emptyQuestions(draft.questions);
    setUnsaid((ids) => (ids.every((id) => still.includes(id)) ? ids : ids.filter((id) => still.includes(id))));
  }, [draft]);

  const [showing, setShowing] = useState(opened.showEmpty);
  const firstUnsaid = unsaid[0];
  useEffect(() => {
    if (!showing || !firstUnsaid) return;
    setShowing(false);
    const card = document.querySelector<HTMLElement>(`[data-question=${JSON.stringify(firstUnsaid)}]`);
    card?.scrollIntoView({ block: "center" });
    (card?.querySelector("textarea") ?? card)?.focus({ preventScroll: true });
  }, [showing, firstUnsaid]);

  const unarchive = useUnarchiveWithUndo({
    kind: "FORM_UNARCHIVE",
    resource: "forms",
    invalidate: () => queryClient.invalidateQueries({ queryKey: formsQueryKeys.root }),
  });
  const archived = Boolean(form.data?.archivedAt) && !(formId && unarchive.back.has(formId));

  const reached = (yes: boolean) => {
    notReachedRef.current = !yes;
    setNotReached(!yes);
  };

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
          ? await answered(updateFormAction({ id, write: toWrite(current, versionRef.current) }))
          : await answered(createFormAction(toWrite(current, null)));
        if (result.status !== ActionStatus.SUCCESS || !result.data) {
          // Saving again would only be refused again: the editor keeps what is typed and says so.
          if (isSavedElsewhere(result)) setConflict(true);
          else {
            const lost = isNotReached(result);
            // Trying again says nothing new: the first card is still on the screen.
            if (!(lost && notReachedRef.current)) showActionError(result);
            reached(!lost);
            setFailed(true);
          }
          return false;
        }
        reached(true);
        setFailed(false);
        const saved = result.data;
        versionRef.current = saved.version;
        if (!id) {
          idRef.current = saved.id;
          setFormId(saved.id);
          if (!gone.current) window.history.replaceState(null, "", `/forms/${saved.id}${window.location.search}`);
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
  useSaveAgain(notReached && !conflict && !held, () => saveRef.current());
  useEffect(() => {
    if (!canEdit || held || conflict || failed || !dirty) return;
    const timer = window.setTimeout(() => void saveRef.current(), AUTOSAVE_MS);
    return () => window.clearTimeout(timer);
  }, [draft, dirty, canEdit, held, conflict, failed]);

  // Leaving inside the app does not ask: what is typed goes out with the page.
  const keepsRef = useRef(false);
  keepsRef.current = canEdit && !held && !conflict;
  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
      const waiting = keepsRef.current && draftRef.current !== null && !sameDraft(draftRef.current, persistedRef.current);
      if (!waiting && !inFlight.current) return;
      const last = waiting ? saveRef.current() : inFlight.current;
      const id = idRef.current;
      if (!id || !last) return;
      void saveOnItsWay(savingKeys.form(id), last);
      // Opened again before it arrives, the editor reads the server's copy rather than this old one.
      queryClient.removeQueries({ queryKey: formsQueryKeys.one(id), exact: true });
    };
  }, [queryClient]);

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
    const empty = emptyQuestions(draft.questions);
    if (empty.length > 0) {
      setUnsaid(empty);
      setShowing(true);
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
              title={t("error.title")}
              message={t("error.description")}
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
          if (idRef.current) void unarchive.start({ id: idRef.current, name: draft.name || tForms("untitled") });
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
                  unsaid={unsaid.includes(q.id)}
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
                  unsaid={unsaid.includes(q.id)}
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
