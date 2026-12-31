"use client";

import { postHref } from "@/lib/navigation/postLink";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import { PlusSignIcon, Cancel01Icon, Clock01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { FieldError } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { NodRing } from "@/components/desact/nod";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { Switch } from "@/components/desact/switch";
import { DatePicker } from "@/components/ui/DatePicker";
import { TimePicker } from "@/components/ui/TimePicker";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useUserFields } from "@/components/hooks/useUserFields";
import type { FieldDTO, FilterDTO } from "@/models/user/fields";
import { FormError } from "@/components/feedback/FormError";
import { messageForError } from "@/lib/errors/errorMessages";
import { useTimeFormatter, isoToday } from "@/lib/date";
import type { AudienceResolved, HubAudience } from "@/models/hub";
import { saveHubPostAction, scheduleHubPostAction } from "../../actions";
import { PostEditor } from "../../document";
import { useAudienceResolve, useHubHome, useInvalidateHub, usePostEdit } from "../../hooks";
import { HubDialogClose, useCompanyName, useHubDates } from "../../shared";
import { AudienceDialog } from "../audience";
import { CoverField } from "./CoverField";
import {
  draftFromEdit,
  emptyPostDraft,
  isPostDirty,
  publishAtOf,
  scheduleStart,
  toPostWrite,
  validatePost,
  validateSchedule,
  type PostDraft,
  type PostErrors,
} from "./postDraft";
import { forgetPostWritten, usePostAutosave, usePostWrittenBeforeLogOut } from "./usePostAutosave";
import { unwrapAction } from "@/lib/errors/unwrapAction";

type Then = "DRAFT" | "PUBLISH" | "SCHEDULE";

/** One audience filter as a chip's words: "{field}: {values}" — option labels where the field has options. */
export const filterChipLabel = (filter: FilterDTO, fields: FieldDTO[] | undefined, goneField: string): string => {
  const field = fields?.find((f) => f.id === filter.field);
  const unknown = fields ? goneField : "…";
  const label = field?.label ?? (filter.field.startsWith("attr:") ? unknown : filter.field);
  const optionLabel = (value: string) => {
    const option = field?.options?.find((o) => o.id === value || o.value === value);
    return option?.label ?? option?.value ?? value;
  };
  const values = filter.values?.length ? filter.values : filter.value ? [filter.value] : [];
  return values.length ? `${label}: ${values.map(optionLabel).join(", ")}` : label;
};

/** A selected filter chip with its ×; the words open the builder. */
const AudienceChip: React.FC<{ label: string; onOpen: () => void; onRemove: () => void }> = ({ label, onOpen, onRemove }) => {
  const t = useTranslations("hub");
  return (
    <span className="inline-flex h-8 max-w-full items-center gap-1 rounded-pill border border-accent-muted bg-accent-muted pr-1.5 pl-3 text-label text-accent-text">
      <button type="button" onClick={onOpen} className="min-w-0 truncate">
        {label}
      </button>
      <button
        type="button"
        aria-label={t("post.removeFilter", { filter: label })}
        onClick={onRemove}
        className="inline-flex size-5 shrink-0 items-center justify-center rounded-pill hover:bg-accent-subtle"
      >
        <Icon icon={Cancel01Icon} size="sm" className="size-3.5" />
      </button>
    </span>
  );
};

/** The audience without one filter; the last one gone, it is everyone again. */
const withoutFilter = (audience: HubAudience, index: number): HubAudience => {
  const filters = audience.filters.filter((_, i) => i !== index);
  return filters.length === 0 && audience.userIds.length === 0 && audience.roleIds.length === 0
    ? { ...audience, mode: "EVERYONE", filters: [] }
    : { ...audience, filters };
};

/** "Who sees it": the audience as filter chips with ×, then "Add filter", which opens the builder; under them, the reach. */
const AudienceField: React.FC<{ draft: PostDraft; onOpen: () => void; onChange: (audience: HubAudience) => void }> = ({ draft, onOpen, onChange }) => {
  const t = useTranslations("hub");
  const company = useCompanyName();
  const fields = useUserFields();
  const resolved = useAudienceResolve(draft.audience);
  const total = resolved.data?.total ?? 0;
  const audience = draft.audience;
  const filtered = audience.mode === "FILTER" && audience.filters.length > 0;
  return (
    <div className="flex flex-col">
      <span className="text-label text-primary">{t("post.whoSees")}</span>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {audience.mode === "FILTER" &&
          audience.filters.map((filter, i) => (
            <AudienceChip key={i} label={filterChipLabel(filter, fields.data, t("post.goneField"))} onOpen={onOpen} onRemove={() => onChange(withoutFilter(audience, i))} />
          ))}
        {audience.mode === "PEOPLE" && (
          <AudienceChip
            label={t("audience.people", { count: audience.userIds.length + audience.roleIds.length })}
            onOpen={onOpen}
            onRemove={() => onChange({ mode: "EVERYONE", filters: [], userIds: [], roleIds: [] })}
          />
        )}
        <button
          type="button"
          onClick={onOpen}
          className="inline-flex h-8 items-center gap-1.5 rounded-pill border border-dashed border-field px-3 text-label text-secondary transition-colors hover:border-strong hover:text-primary"
        >
          <Icon icon={PlusSignIcon} size="sm" className="size-3.5" />
          {t("post.addFilter")}
        </button>
        {resolved.isFetching && <NodRing size="sm" />}
      </div>
      {/* No count until it is known. */}
      {resolved.data && (
        <span className="mt-2 text-hint text-tertiary">
          {audience.mode === "EVERYONE"
            ? t("audience.everyoneCount", { company, count: total })
            : `${t("audience.people", { count: total })}${filtered ? t("audience.joinLater") : ""}`}
        </span>
      )}
    </div>
  );
};

/** Schedule: a date and a time, and "Schedule for {d Mon}, {HH:mm}". */
const SchedulePopover: React.FC<{ busy: boolean; publishAt: string | null; onSchedule: (publishAt: string, when: { date: string; time: string }) => void; disabled?: boolean }> = ({
  busy,
  publishAt,
  onSchedule,
  disabled,
}) => {
  const t = useTranslations("hub");
  const dates = useHubDates();
  const formatTime = useTimeFormatter();
  const [open, setOpen] = React.useState(false);
  const [start] = React.useState(() => scheduleStart(publishAt));
  const [date, setDate] = React.useState(start.date);
  const [time, setTime] = React.useState(start.time);
  const [error, setError] = React.useState<string | null>(null);
  const label = date && time ? t("post.scheduleFor", { date: dates.short(date), time: formatTime.ofDay(time) }) : t("post.schedule");
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="secondary" className="gap-1.5" disabled={disabled}>
          <Icon icon={Clock01Icon} size="sm" />
          {t("post.schedule")}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="flex w-80 flex-col gap-3 p-3">
        <div className="flex gap-2">
          <label className="flex min-w-0 flex-1 flex-col gap-1 text-label text-secondary">
            {t("post.date")}
            <DatePicker value={date} onChange={setDate} min={isoToday()} ariaLabel={t("post.date")} />
          </label>
          <label className="flex w-28 flex-col gap-1 text-label text-secondary">
            {t("post.time")}
            <TimePicker value={time} onChange={setTime} ariaLabel={t("post.time")} />
          </label>
        </div>
        {error && <FieldError>{error}</FieldError>}
        <Button
          type="button"
          loading={busy}
          onClick={() => {
            const problem = validateSchedule(date, time);
            if (problem) {
              setError(problem === "past" ? t("post.schedulePast") : t("post.scheduleRequired"));
              return;
            }
            setError(null);
            onSchedule(publishAtOf(date, time), { date: dates.short(date), time: formatTime.ofDay(time) });
            setOpen(false);
          }}
        >
          {label}
        </Button>
      </PopoverContent>
    </Popover>
  );
};

/**
 * New post / Edit post: the cover, the title (required), the text, who sees it, Pin to the top and Notify people; Save
 * draft, Schedule, Publish. A published post's footer is Cancel / Save changes; a draft
 * saves itself. Show on Home is not offered until the Company news widget exists.
 */
export const PostEditorDialog: React.FC<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  postId: string | null;
  /** A new post's text written already, by the chat. */
  written?: PostDraft | null;
}> = ({ open: openAsked, onOpenChange, postId: postAsked, written: writtenAsked = null }) => {
  const t = useTranslations("hub");
  // The post somebody was writing when their session ended opens by itself on the page they come back to.
  const [back, forgetBack] = usePostWrittenBeforeLogOut();
  const open = openAsked || back !== null;
  const postId = back ? back.id : postAsked;
  const written = back ? back.draft : writtenAsked;
  const close = () => {
    forgetBack();
    forgetPostWritten();
    onOpenChange(false);
  };
  const edit = usePostEdit(open ? postId : null);
  // A new post has no edit answer to carry "Unpins …", so the post pinned now comes from the hub's home.
  const home = useHubHome("ALL");
  const pinnedNow = postId ? null : home.data?.pinned?.title ?? null;
  const [unsaved, setUnsaved] = React.useState(false);
  // The form saves a draft on its way out; until it is mounted, closing is plain.
  const requestClose = React.useRef<() => void>(() => onOpenChange(false));
  React.useEffect(() => {
    if (!open) requestClose.current = () => onOpenChange(false);
  }, [open, onOpenChange]);
  return (
    <Dialog open={open} onOpenChange={(next) => !next && requestClose.current()}>
      {open && (
        <DialogContent unsaved={unsaved} size="lg" className="flex max-h-[90vh] flex-col gap-0 p-0" hideClose>
          {postId && edit.isLoading ? (
            <div className="flex justify-center py-16">
              <DialogTitle className="sr-only">{t("post.editTitle")}</DialogTitle>
              <NodRing />
            </div>
          ) : postId && (edit.isError || !edit.data) ? (
            <div className="p-6">
              <DialogTitle className="sr-only">{t("post.editTitle")}</DialogTitle>
              <ErrorState compact error={edit.error} onRetry={() => void edit.refetch()} />
            </div>
          ) : (
            <PostForm
              key={back ? "back" : (postId ?? "new")}
              postId={postId}
              initial={edit.data ? draftFromEdit(edit.data) : emptyPostDraft()}
              written={postId && !back ? null : written}
              status={edit.data?.status ?? null}
              publishAt={edit.data?.publishAt ?? null}
              version={edit.data?.version ?? null}
              restored={Boolean(back?.id)}
              pinnedElsewhereTitle={edit.data?.pinnedElsewhereTitle ?? pinnedNow}
              onClose={close}
              registerClose={(close) => {
                requestClose.current = close;
              }}
              onUnsavedChange={setUnsaved}
            />
          )}
        </DialogContent>
      )}
    </Dialog>
  );
};

/** The form itself, mounted once its post is known. */
export const PostForm: React.FC<{
  postId: string | null;
  initial: PostDraft;
  /** What the form opens with in place of `initial`; closing asks about it as about anything typed. */
  written?: PostDraft | null;
  status: "DRAFT" | "SCHEDULED" | "PUBLISHED" | null;
  /** When a scheduled post goes out: Schedule opens on it. */
  publishAt?: string | null;
  /** What the post was read at; its save is refused over somebody else's. */
  version?: number | null;
  /** The post came back by itself after a log out in the middle of writing it. */
  restored?: boolean;
  pinnedElsewhereTitle: string | null;
  onClose: () => void;
  /** Hands the dialog this form's own close, which saves a draft first. */
  registerClose?: (close: () => void) => void;
  /** Whether closing now would lose something written. */
  onUnsavedChange?: (unsaved: boolean) => void;
}> = ({ postId, initial, written = null, status, publishAt = null, version = null, restored = false, pinnedElsewhereTitle, onClose, registerClose, onUnsavedChange }) => {
  const t = useTranslations("hub");
  const router = useRouter();
  const invalidate = useInvalidateHub();
  const [draft, setDraft] = React.useState<PostDraft>(written ?? initial);
  const [errors, setErrors] = React.useState<PostErrors>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState<Then | null>(null);
  const [audienceOpen, setAudienceOpen] = React.useState(false);
  const published = status === "PUBLISHED";
  // What this form last wrote: a publish or a schedule refused after the save leaves the form open, and trying again
  // saves the same post at its new version — not a second one, nor over "somebody else's".
  const saved = React.useRef<{ id: string | null; version: number | null }>({ id: postId, version });
  const set = <K extends keyof PostDraft>(key: K, value: PostDraft[K]) => setDraft((d) => ({ ...d, [key]: value }));

  // A draft saves itself as it is written; a scheduled or published post changes only when its author says so.
  const autosaves = status === null || status === "DRAFT";
  const autosave = usePostAutosave({
    draft,
    enabled: autosaves && busy === null,
    startsFrom: initial,
    saved,
  });
  const dirty = isPostDirty(draft, initial);
  const { takenOver } = autosave;
  const unsaved = dirty && (!autosaves || !draft.title.trim() || takenOver !== null);
  const [leaving, setLeaving] = React.useState(false);
  React.useEffect(() => {
    if (takenOver !== null) setFormError(messageForError(takenOver));
  }, [takenOver]);
  React.useEffect(() => {
    onUnsavedChange?.(unsaved);
    return () => onUnsavedChange?.(false);
  }, [unsaved, onUnsavedChange]);
  const tryClose = async () => {
    if (dirty && takenOver !== null) return setLeaving(true);
    if (!dirty || unsaved) return onClose();
    const failure = await autosave.flush();
    if (failure) return setFormError(messageForError(failure));
    void invalidate();
    onClose();
    toast.success(t("post.draftSaved"));
  };
  React.useEffect(() => {
    registerClose?.(() => void tryClose());
  });

  const submit = async (then: Then, publishAt: string | null = null, when?: { date: string; time: string }) => {
    const found = validatePost(draft);
    setErrors(found);
    if (found.title) return;
    setBusy(then);
    setFormError(null);
    try {
      await autosave.settle();
      saved.current = unwrapAction(await saveHubPostAction({ id: saved.current.id, write: toPostWrite(draft, saved.current.version) }));
      autosave.wrote(draft);
      const id = saved.current.id!;
      if (!published && then === "SCHEDULE" && publishAt) unwrapAction(await scheduleHubPostAction({ id, publishAt }));
      // Saved first; going out is held, so Undo leaves what was written as a draft and nobody is told.
      if (!published && then === "PUBLISH") {
        const held = await holdWithUndo({
          kind: "HUB_POST_PUBLISH",
          targetId: id,
          message: t("post.published"),
          invalidate,
          action: { label: t("post.view"), onClick: () => router.push(postHref(id), { scroll: false }) },
        });
        if (held) onClose();
        return;
      }
      void invalidate();
      onClose();
      if (published) toast.success(t("post.savedChanges"));
      else if (then === "DRAFT") toast.success(t("post.draftSaved"));
      else if (when) toast.success(t("post.scheduledToast", when));
    } catch (error) {
      setFormError(messageForError(error));
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <ConfirmCancelModal isOpen={leaving} onCancelAction={() => setLeaving(false)} onConfirmAction={onClose} />
      <form
        className="flex min-h-0 flex-1 flex-col"
        onSubmit={(e) => {
          e.preventDefault();
          void submit(published ? "DRAFT" : "PUBLISH");
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            if (!unsaved) void tryClose();
          }
        }}
      >
        <DialogHeader className="flex-row items-center justify-between gap-4 pt-5 pr-6 pb-4 pl-6">
          <span className="flex min-w-0 flex-wrap items-baseline gap-x-3.5 gap-y-0.5">
            <DialogTitle>{postId && !restored ? t("post.editTitle") : t("post.newTitle")}</DialogTitle>
            {restored && <span className="text-label font-normal text-secondary">{t("post.loggedOut")}</span>}
          </span>
          <DialogDescription className="sr-only">{postId ? t("post.editTitle") : t("post.newTitle")}</DialogDescription>
          {!published && <HubDialogClose onClick={() => void tryClose()} />}
        </DialogHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-[18px] overflow-y-auto px-6 pb-5">
          <CoverField value={draft.coverFileId} onChange={(id) => set("coverFileId", id)} />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="hub-post-title" className="text-label text-primary">
              {t("post.title")}
            </label>
            <Input
              id="hub-post-title"
              autoFocus
              value={draft.title}
              aria-invalid={errors.title ? true : undefined}
              onChange={(e) => {
                set("title", e.target.value);
                if (errors.title) setErrors({});
              }}
              className="h-11 text-home-sentence"
            />
            <FieldError>{errors.title ? t("post.titleRequired") : null}</FieldError>
          </div>
          <div className="flex flex-col gap-1.5">
            <span id="hub-post-text" className="text-label text-primary">
              {t("post.text")}
            </span>
            <PostEditor body={draft.body} onChange={(body) => set("body", body)} labelledBy="hub-post-text" />
          </div>
          <div className="flex flex-col gap-6 sm:flex-row">
            <div className="flex min-w-0 flex-1 flex-col gap-4">
              <AudienceField draft={draft} onOpen={() => setAudienceOpen(true)} onChange={(audience) => set("audience", audience)} />
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-[280px]">
              <div className="flex flex-col gap-1">
                <label className="flex items-center justify-between gap-3 text-label text-primary">
                  {t("post.pin")}
                  <Switch checked={draft.pinned} onCheckedChange={(v) => set("pinned", v)} aria-label={t("post.pin")} />
                </label>
                {draft.pinned && pinnedElsewhereTitle && (
                  <span className="text-hint text-tertiary">{t("post.unpins", { title: pinnedElsewhereTitle })}</span>
                )}
              </div>
              <div className="flex flex-col gap-1">
                <label className="flex items-center justify-between gap-3 text-label text-primary">
                  {t("post.notify")}
                  <Switch checked={draft.notifyPeople} onCheckedChange={(v) => set("notifyPeople", v)} aria-label={t("post.notify")} />
                </label>
                <span className="text-hint text-tertiary">{t("post.notifyHint")}</span>
              </div>
            </div>
          </div>
          <FormError message={formError} />
        </div>
        <DialogFooter className="items-center border-t border-divider px-6 py-4 sm:justify-between">
          {published ? (
            <>
              <span />
              <span className="flex gap-2">
                <DialogCancel onClick={() => void tryClose()}>
                  {t("actions.cancel")}
                </DialogCancel>
                <Button type="submit" loading={busy !== null} loadingLabel={t("post.saving")}>
                  {t("post.saveChanges")}
                </Button>
              </span>
            </>
          ) : (
            <>
              <Button type="button" variant="ghost" loading={busy === "DRAFT"} disabled={busy !== null} onClick={() => void submit("DRAFT")}>
                {t("post.saveDraft")}
              </Button>
              <span className="flex gap-2">
                <SchedulePopover
                  busy={busy === "SCHEDULE"}
                  publishAt={publishAt}
                  disabled={busy !== null}
                  onSchedule={(publishAt, when) => void submit("SCHEDULE", publishAt, when)}
                />
                <Button type="submit" loading={busy === "PUBLISH"} disabled={busy !== null && busy !== "PUBLISH"}>
                  {t("post.publish")}
                </Button>
              </span>
            </>
          )}
        </DialogFooter>
      </form>
      <AudienceDialog
        open={audienceOpen}
        onOpenChange={setAudienceOpen}
        subject="post"
        value={draft.audience}
        onApply={(audience: typeof draft.audience, _resolved: AudienceResolved | undefined) => set("audience", audience)}
      />
    </>
  );
};
