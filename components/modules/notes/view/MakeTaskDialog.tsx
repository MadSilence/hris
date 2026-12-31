"use client";

import { firstWordOf } from "@/models/user/personName";
import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { ConfirmCancelModal, submitFormIn, useConfirmDiscard } from "@/components/ui/ConfirmCancelModal";
import { Input } from "@/components/desact/input";
import { Label } from "@/components/desact/label";
import { RequiredMark } from "@/components/ui/RequiredLabel";
import { Combobox, type ComboboxOption } from "@/components/ui/Combobox";
import { DatePicker } from "@/components/ui/DatePicker";
import { FormError } from "@/components/feedback/FormError";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider";
import { useDebouncedValue } from "@/components/hooks/useDebouncedValue";
import { useShortDates } from "@/lib/date";
import type { Note, NoteCandidate } from "@/models/notes";
import { noteFirstLine, noteOneLine, parseNote } from "../editor/noteDoc";
import { useNotePeople } from "../hooks/useNotesQueries";
import { pronounSelect } from "@/models/user/pronouns";

/**
 * "Make it a task": the note quoted, then Task (the note's first line, editable), For (the reader by default) and
 * Due (optional); a quiet line under them when the chosen person cannot read the notes about the person.
 */
export const MakeTaskDialog: React.FC<{
  userId: string;
  personName: string;
  note: Note;
  onClose: () => void;
  onCreate: (task: { title: string; assigneeUserId: string | null; dueDate: string | null }) => Promise<string | null>;
}> = ({ userId, personName, note, onClose, onCreate }) => {
  const t = useTranslations("notes");
  const dates = useShortDates();
  const { user: me } = useCurrentUser();
  const doc = React.useMemo(() => parseNote(note.body), [note.body]);
  const [title, setTitle] = React.useState(() => noteFirstLine(doc));
  const [assignee, setAssignee] = React.useState<string | null>(me?.id ?? null);
  const [due, setDue] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [search, setSearch] = React.useState("");
  const first = useNotePeople(userId, "", false);
  const matching = useNotePeople(userId, useDebouncedValue(search, 250), false);
  const people = (search ? matching : first).data;
  const found = React.useMemo(() => people ?? [], [people]);
  // Somebody only the search finds is kept, to name the field once it closes on the first people again.
  const [picked, setPicked] = React.useState<NoteCandidate | null>(null);
  const chosen = [...found, ...(first.data ?? []), ...(picked ? [picked] : [])].find((p) => p.id === assignee) ?? null;

  const options: ComboboxOption[] = React.useMemo(
    () =>
      (search || !chosen || found.includes(chosen) ? found : [chosen, ...found]).map((p) => ({
        value: p.id,
        label: p.id === me?.id ? t("task.you", { name: p.name }) : p.name,
        keywords: p.name,
        hint: p.jobTitle ?? undefined,
        icon: <PersonAvatar name={p.name} avatarUrl={p.avatarUrl} size={22} />,
      })),
    [found, chosen, search, me?.id, t],
  );

  const create = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const id = await onCreate({ title: title.trim(), assigneeUserId: assignee, dueDate: due || null });
      if (id) onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const [opened] = React.useState(() => ({ title, assignee }));
  const changes = [title !== opened.title, assignee !== opened.assignee, due !== ""].filter(Boolean).length;
  const leaveFormRef = React.useRef<HTMLDivElement>(null);
  const discard = useConfirmDiscard({ dirty: changes > 0, changes, busy, onClose, onSave: () => submitFormIn(leaveFormRef) });

  return (
    <>
    <Dialog open onOpenChange={(open) => !open && discard.requestClose()}>
      <DialogContent ref={leaveFormRef}>
        <DialogHeader>
          <DialogTitle>{t("task.title")}</DialogTitle>
          <DialogDescription className="sr-only">{t("task.title")}</DialogDescription>
        </DialogHeader>

        <form
          className="flex flex-col gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            void create();
          }}
        >
          <figure className="note-r12 flex flex-col gap-1 bg-subtle px-3.5 py-3">
            <figcaption className="flex items-center gap-1.5 text-hint text-tertiary">
              <PersonAvatar name={note.author?.name ?? null} avatarUrl={note.author?.avatarUrl} size={20} />
              {t("task.quoteMeta", { author: note.author?.name ?? t("list.formerColleague"), date: dates.date(note.createdAt, { weekday: true }) })}
            </figcaption>
            <blockquote className="line-clamp-2 text-body text-secondary">{noteOneLine(doc)}</blockquote>
          </figure>

          <div className="flex flex-col gap-2">
            <Label htmlFor="note-task-title">{t("task.task")}<RequiredMark /></Label>
            <Input id="note-task-title" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus maxLength={200} />
          </div>

          <div className="flex flex-col gap-2.5">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex min-w-0 flex-col gap-2">
                <Label id="note-task-for">{t("task.for")}</Label>
                <Combobox
                  aria-labelledby="note-task-for"
                  options={options}
                  value={assignee}
                  onChange={(value) => {
                    setAssignee(value);
                    setPicked((before) => found.find((p) => p.id === value) ?? before);
                  }}
                  onQueryChange={setSearch}
                  clearable={false}
                />
              </div>
              <div className="flex min-w-0 flex-col gap-2">
                <Label htmlFor="note-task-due">
                  {t("task.due")}
                </Label>
                <DatePicker id="note-task-due" value={due} onChange={setDue} placeholder={t("task.noDueDate")} clearable />
              </div>
            </div>
            {chosen && !chosen.canSeeNotes && (
              <p className="text-label font-normal text-secondary">
                {t("task.cannotSee", {
                  name: firstWordOf(chosen.name),
                  person: personName,
                  // The chosen person's own pronouns — "They’ll" when not said.
                  pronoun: pronounSelect(chosen.pronouns),
                })}
              </p>
            )}
          </div>

          {error && <FormError message={error} />}

          <DialogFooter>
            <DialogCancel variant="ghost" onClick={discard.requestClose}>
              {t("task.cancel")}
            </DialogCancel>
            <Button type="submit" loading={busy}>
              {t("task.create")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
    <ConfirmCancelModal {...discard.confirmProps} />
    </>
  );
};
