"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { UserGroupIcon } from "@hugeicons/core-free-icons";
import { Banner } from "@/components/desact/alert";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { EmptyState, NoResults } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { ForbiddenError, NotFoundError } from "@/components/clients/exceptions";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider";
import { SearchBox } from "@/components/ui/SearchBox";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { useProfileEditGuard } from "@/components/modules/organization/modules/profile/context/ProfileEditGuard";
import { useUser } from "@/components/hooks/useUser/useUser";
import { useCompanyData } from "@/components/providers/CompanyDataProvider";
import { showError, showSuccess } from "@/lib/errors/errorToast";
import { showUndoToast } from "@/lib/feedback/undoToast";
import { useShortDates } from "@/lib/date";
import { noteLinkPath, type Note } from "@/models/notes";
import {
  createNoteAction,
  deleteNoteAction,
  makeNoteTaskAction,
  pinNoteAction,
  restoreNoteAction,
  updateNoteAction,
} from "./actions/notesActions";
import { useInvalidateNotes, useNote, useNotes } from "./hooks/useNotesQueries";
import { NoteComposer, type ComposerSubmit, type NoteDraft } from "./editor/NoteComposer";
import { NoteEditor } from "./editor/NoteEditor";
import { NoteCard, type NoteActions } from "./view/NoteCard";
import { MakeTaskDialog } from "./view/MakeTaskDialog";
import { givenName } from "@/models/user/personName";
import { unwrapAction } from "@/lib/errors/unwrapAction";

/** "First 3, then Show 2 more pinned". */
const PINNED_SHOWN = 3;
const SEARCH_DEBOUNCE_MS = 250;

const localDay = (iso: string): string => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** The hairline label of a group: "Pinned", "Today", "Thu, 19 Nov". */
const GroupLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex items-center gap-3 text-hint font-medium text-tertiary">
    <span className="flex-none">{children}</span>
    <span aria-hidden className="h-px flex-1 bg-divider" />
  </div>
);

/** The field is ready at once; grey rows below while the notes load — and at the end, while more do. */
const SkeletonRows: React.FC<{ rows?: number; label?: string }> = ({ rows = 3, label }) => (
  <div className="flex flex-col gap-6" aria-busy="true" aria-label={label}>
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className="flex gap-3">
        <Skeleton className="size-7 rounded-pill" />
        <div className="flex flex-1 flex-col gap-2 pt-0.5">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-4 w-3/4" />
          {i === 0 && <Skeleton className="h-4 w-1/2" />}
        </div>
      </div>
    ))}
  </div>
);

/**
 * The profile's Notes tab: the field, the bar (All notes and the count, the search), Pinned, then the notes day by
 * day, newest first. The person themself sees only what was shown to them, read-only.
 */
export const NotesTab: React.FC<{ userId: string }> = ({ userId }) => {
  const t = useTranslations("notes");
  const router = useRouter();
  const params = useSearchParams();
  const dates = useShortDates();
  const { data: person } = useUser(userId);
  const { company } = useCompanyData();
  const { user: me } = useCurrentUser();
  // Known before the notes answer, so the person does not see the field flash on their own tab; a System Owner, who
  // may write there, gets it with the answer.
  const isSelf = Boolean(me?.id) && me?.id === userId;
  const personName = givenName(person ?? {});
  const companyName = company?.name ?? "";

  const [search, setSearch] = React.useState("");
  const [query, setQuery] = React.useState("");
  React.useEffect(() => {
    const id = window.setTimeout(() => setQuery(search.trim()), SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(id);
  }, [search]);

  const notes = useNotes(userId, query);
  const invalidate = useInvalidateNotes(userId);
  const pages = React.useMemo(() => notes.data?.pages ?? [], [notes.data]);
  const first = pages[0];
  const viewer = first?.viewer;
  const subjectView = viewer?.mode === "SUBJECT";
  const canWrite = viewer?.canWrite ?? false;
  const pinned = React.useMemo(() => first?.pinned ?? [], [first]);
  const items = React.useMemo(() => pages.flatMap((p) => p.items), [pages]);
  const total = first?.total ?? 0;

  const [showAllPinned, setShowAllPinned] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [taskFor, setTaskFor] = React.useState<Note | null>(null);
  const [justAdded, setJustAdded] = React.useState<string | null>(null);

  // ── what is typed and not saved: the field's draft, and the note edited in place ──
  const { setDirty, leaveTo } = useProfileEditGuard();
  const [newDraft, setNewDraft] = React.useState<NoteDraft | null>(null);
  const [editDraft, setEditDraft] = React.useState<NoteDraft | null>(null);
  React.useEffect(() => {
    const drafts = [editDraft, newDraft].filter((d) => d !== null);
    setDirty(drafts.length > 0, async () => {
      for (const draft of drafts) if (!(await draft.save())) return false;
      return true;
    });
  }, [editDraft, newDraft, setDirty]);
  React.useEffect(() => () => setDirty(false), [setDirty]);
  // What waits while the question about the edited note is open: closing it, editing another, searching.
  const [waiting, setWaiting] = React.useState<{ go: () => void } | null>(null);
  const closeEditThen = (go: () => void) => {
    if (editDraft) setWaiting({ go });
    else go();
  };
  // The toast outlives the tab, and the profile's guard with it.
  const mounted = React.useRef(true);
  React.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // ── a link to one note ──
  const linked = params.get("note");
  const target = useNote(userId, linked);
  const [linkShown, setLinkShown] = React.useState<string | null>(null);
  const linkedGone = Boolean(linked) && target.error instanceof NotFoundError;
  const linkedRefused = Boolean(linked) && target.error instanceof ForbiddenError;
  const loadedIds = React.useMemo(() => new Set([...pinned, ...items].map((n) => n.id)), [pinned, items]);
  React.useEffect(() => {
    if (!linked || !target.data || linkShown === linked || query) return;
    if (!loadedIds.has(linked)) {
      // An older note: read on until it is on the page.
      if (notes.hasNextPage && !notes.isFetchingNextPage && !notes.isFetchNextPageError) void notes.fetchNextPage();
      return;
    }
    if (pinned.slice(PINNED_SHOWN).some((n) => n.id === linked)) setShowAllPinned(true);
    setLinkShown(linked);
    window.requestAnimationFrame(() => document.getElementById(`note-${linked}`)?.scrollIntoView({ block: "center" }));
  }, [linked, target.data, loadedIds, linkShown, query, notes, pinned]);

  // ── the end of the list: more as the reader nears it ──
  const sentinel = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const el = sentinel.current;
    if (!el || !notes.hasNextPage) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting) && !notes.isFetchingNextPage) void notes.fetchNextPage();
    }, { rootMargin: "400px 0px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, [notes]);

  // ── writing ──
  const add = async (value: ComposerSubmit): Promise<boolean> => {
    try {
      const created = unwrapAction(await createNoteAction({ userId, write: value }));
      // Another reading of the list would take the note being edited off the page, its text with it.
      if (!editDraft) setSearch("");
      setJustAdded(created.id);
      window.setTimeout(() => setJustAdded((id) => (id === created.id ? null : id)), 1400);
      await invalidate();
      return true;
    } catch (error) {
      showError(error);
      return false;
    }
  };

  const run = async (action: () => Promise<unknown>) => {
    try {
      await action();
    } catch (error) {
      showError(error);
    }
    // Read again either way: a refusal often means the list is stale — somebody else deleted or changed the note.
    await invalidate();
  };

  const actions: NoteActions = {
    edit: (note) => closeEditThen(() => setEditingId(note.id)),
    pin: (note, pinnedNow) => void run(async () => unwrapAction(await pinNoteAction({ userId, noteId: note.id, pinned: pinnedNow }))),
    show: (note, visible) =>
      void run(async () => unwrapAction(await updateNoteAction({ userId, noteId: note.id, write: { visibleToSubject: visible } }))),
    makeTask: (note) => setTaskFor(note),
    copyLink: (note) => {
      const url = `${window.location.origin}${noteLinkPath(userId, note.id)}`;
      // A browser that refuses the clipboard says so in its own words ("Write permission denied"); the reader gets ours.
      const refused = () => showError(new Error(t("toast.copyFailed")));
      if (!navigator.clipboard) {
        refused();
        return;
      }
      void navigator.clipboard.writeText(url).then(() => showSuccess(t("toast.linkCopied")), refused);
    },
    // Deleted at once, no confirm; the toast's Undo restores it. A reversal, not a hold: putting it back tells
    // nobody.
    remove: (note) =>
      void run(async () => {
        unwrapAction(await deleteNoteAction({ userId, noteId: note.id }));
        showUndoToast({
          message: t("toast.deleted"),
          onUndo: async () => {
            unwrapAction(await restoreNoteAction({ userId, noteId: note.id }));
            await invalidate();
          },
        });
      }),
  };

  const createTask = async (task: { title: string; assigneeUserId: string | null; dueDate: string | null }) => {
    if (!taskFor) return null;
    const created = unwrapAction(await makeNoteTaskAction({ userId, noteId: taskFor.id, task }));
    await invalidate();
    toast.success(t("toast.taskCreated"), { action: { label: t("toast.open"), onClick: () => (mounted.current ? leaveTo("/tasks") : router.push("/tasks")) } });
    return created.id;
  };

  // ── groups ──
  const today = localDay(new Date().toISOString());
  const dayLabel = (iso: string): string => {
    if (localDay(iso) === today) return t("list.today");
    return dates.date(iso, { weekday: true });
  };
  const days = React.useMemo(() => {
    const out: { day: string; notes: Note[] }[] = [];
    for (const note of items) {
      const day = localDay(note.createdAt);
      const last = out[out.length - 1];
      if (last && last.day === day) last.notes.push(note);
      else out.push({ day, notes: [note] });
    }
    return out;
  }, [items]);

  const card = (note: Note) => (
    <NoteCard
      key={note.id}
      note={note}
      userId={userId}
      personName={personName}
      companyName={companyName}
      canWrite={canWrite}
      subjectView={subjectView}
      query={query}
      actions={actions}
      highlight={justAdded === note.id ? "added" : linkShown === note.id ? "link" : null}
      editor={
        editingId === note.id ? (
          <NoteEditor
            userId={userId}
            personName={personName}
            note={note}
            reread={invalidate}
            onSaved={() => setEditingId(null)}
            onCancel={() => closeEditThen(() => setEditingId(null))}
            onDraft={setEditDraft}
          />
        ) : undefined
      }
    />
  );

  if (linkedRefused) return <AccessDenied />;

  const loading = notes.isPending;
  const showComposer = canWrite || (loading && !isSelf);
  // A next page or a re-read that fails leaves the notes already here; a refusal does not.
  const unread = notes.isError && (!first || notes.error instanceof ForbiddenError);
  const empty = !loading && !unread && total === 0;
  const shownPinned = showAllPinned ? pinned : pinned.slice(0, PINNED_SHOWN);

  return (
    <div className="flex min-h-full max-w-[1116px] flex-col pr-6 pb-10 pl-7">
      {showComposer && (
        <NoteComposer key={`composer-${userId}`} userId={userId} personName={personName} onSubmit={add} onDraft={setNewDraft} />
      )}

      {subjectView && (
        <div className="note-r12 mx-3 flex items-center gap-2 bg-subtle px-4 py-3 text-body text-secondary">
          <Icon icon={UserGroupIcon} size="sm" className="flex-none" />
          {t("list.personLine")}
        </div>
      )}

      {linkedGone && !loading && (
        <Banner className="mx-3 mt-7">{t("list.linkDeleted", { name: personName })}</Banner>
      )}

      {unread ? (
        <div className="flex flex-1 items-center justify-center">
          <ErrorState
            error={notes.error}
            title={t("error.title")}
            message={t("error.description")}
            onRetry={() => void notes.refetch()}
          />
        </div>
      ) : empty && !query ? (
        <div className="flex flex-1 flex-col">
          <EmptyState
            scene="notes"
            title={t("empty.title")}
            description={subjectView ? "" : t("empty.description", { name: personName })}
            className="flex-1 [&_[data-slot=empty-state-copy]]:mt-5"
          />
        </div>
      ) : (
        <div className="mx-3 flex flex-1 flex-col">
          <div className="mt-7 flex h-8 items-center justify-between gap-4">
            <p className="text-body font-semibold text-primary">
              {query ? (
                t("bar.matches", { count: total })
              ) : (
                <>
                  {t("bar.allNotes")} <span className="ml-1 text-label font-normal text-tertiary">{loading ? "" : total}</span>
                </>
              )}
            </p>
            <SearchBox searchIn="notes" value={search} onChange={(next) => closeEditThen(() => setSearch(next))} aria-label={t("bar.search")} />
          </div>

          {loading ? (
            <div className="mt-6">
              <SkeletonRows />
            </div>
          ) : query && total === 0 ? (
            <div className="flex flex-1 flex-col">
              <NoResults title={t("noResults.title", { query })} hint={t("noResults.hint")} />
            </div>
          ) : (
            <div className="mt-6 flex flex-col gap-6">
              {shownPinned.length > 0 && !query && (
                <section className="flex flex-col gap-1">
                  <GroupLabel>{t("list.pinned")}</GroupLabel>
                  {shownPinned.map(card)}
                  {pinned.length > shownPinned.length && (
                    <button
                      type="button"
                      onClick={() => setShowAllPinned(true)}
                      className="ml-10 self-start text-label font-medium text-accent hover:underline"
                    >
                      {t("list.showMorePinned", { count: pinned.length - shownPinned.length })}
                    </button>
                  )}
                </section>
              )}
              {days.map((group) => (
                <section key={group.day} className="flex flex-col gap-1">
                  <GroupLabel>{dayLabel(group.notes[0].createdAt)}</GroupLabel>
                  {group.notes.map(card)}
                </section>
              ))}
              {notes.isFetchNextPageError ? (
                <ErrorState
                  compact
                  error={notes.error}
                  title={t("error.title")}
                  message={t("error.description")}
                  onRetry={() => void notes.fetchNextPage()}
                />
              ) : (
                notes.hasNextPage && (
                  <div ref={sentinel}>
                    <SkeletonRows rows={2} label={t("list.loadingMore")} />
                  </div>
                )
              )}
            </div>
          )}
        </div>
      )}

      <ConfirmCancelModal
        isOpen={waiting !== null}
        onSaveAction={() => editDraft?.save() ?? Promise.resolve(true)}
        onCancelAction={() => setWaiting(null)}
        onConfirmAction={() => {
          setWaiting(null);
          setEditingId(null);
          waiting?.go();
        }}
      />

      {taskFor && (
        <MakeTaskDialog
          userId={userId}
          personName={personName}
          note={taskFor}
          onClose={() => setTaskFor(null)}
          onCreate={createTask}
        />
      )}
    </div>
  );
};
