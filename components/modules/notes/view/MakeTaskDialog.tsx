"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Input } from "@/components/desact/input";
import { Label } from "@/components/desact/label";
import { Combobox, type ComboboxOption } from "@/components/ui/Combobox";
import { DatePicker } from "@/components/ui/DatePicker";
import { FormError } from "@/components/feedback/FormError";
import { PersonAvatar } from "@/components/modules/automations/shared/PersonAvatar";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider";
import { useShortDates } from "@/lib/date";
import type { Note } from "@/models/notes";
import { noteFirstLine, noteOneLine, parseNote } from "../editor/noteDoc";
import { useNotePeople } from "../hooks/useNotesQueries";
import { OptionalMark } from "@/components/ui/RequiredLabel";
import { pronounSelect } from "@/models/user/pronouns";

/**
 * "Make it a task" (N07b, N07c): the note quoted on the subtle surface, then Task (the note's first line, editable), For
 * (the reader by default; the field is its own search) and Due (optional) side by side; a quiet line under them when the
 * chosen person cannot read the notes about the person (N07c). Cancel and Create task. The Dialog at 560 (SPEC § 13.7).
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
  const people = useNotePeople(userId, "", false);

  const options: ComboboxOption[] = React.useMemo(
    () =>
      (people.data ?? []).map((p) => ({
        value: p.id,
        label: p.id === me?.id ? t("task.you", { name: p.name }) : p.name,
        keywords: p.name,
        hint: p.jobTitle ?? undefined,
        icon: <PersonAvatar name={p.name} avatarUrl={p.avatarUrl} size={22} />,
      })),
    [people.data, me?.id, t],
  );
  const chosen = (people.data ?? []).find((p) => p.id === assignee) ?? null;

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

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent>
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
            <Label htmlFor="note-task-title">{t("task.task")}</Label>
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
                  onChange={(value) => setAssignee(value)}
                  clearable={false}
                />
              </div>
              <div className="flex min-w-0 flex-col gap-2">
                <Label htmlFor="note-task-due">
                  {t("task.due")}<OptionalMark />
                </Label>
                <DatePicker id="note-task-due" value={due} onChange={setDue} placeholder={t("task.noDueDate")} clearable />
              </div>
            </div>
            {chosen && !chosen.canSeeNotes && (
              <p className="text-label font-normal text-secondary">
                {t("task.cannotSee", {
                  name: chosen.name.split(" ")[0] ?? chosen.name,
                  person: personName,
                  // P6 (2026-12-03, replacing PN4): the chosen person's own pronouns — "They’ll" when not said.
                  pronoun: pronounSelect(chosen.pronouns),
                })}
              </p>
            )}
          </div>

          {error && <FormError message={error} />}

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>
              {t("task.cancel")}
            </Button>
            <Button type="submit" loading={busy}>
              {t("task.create")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
