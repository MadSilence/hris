"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import {
  CheckmarkSquare02Icon,
  Delete02Icon,
  Link01Icon,
  PencilEdit02Icon,
  PinIcon,
  PinOffIcon,
  ViewIcon,
  ViewOffSlashIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { RowAction, RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { PersonAvatar } from "@/components/modules/automations/shared/PersonAvatar";
import { cn } from "@/lib/cn";
import type { Note } from "@/models/notes";
import { NoteBodyView } from "./NoteBodyView";
import { NoteFiles } from "./NoteFiles";
import { TaskLinkChip } from "./TaskLinkChip";

/** A long note folds after six lines (N14): 6 × 22. */
const FOLD_PX = 6 * 22;

export type NoteActions = {
  edit: (note: Note) => void;
  pin: (note: Note, pinned: boolean) => void;
  show: (note: Note, visible: boolean) => void;
  makeTask: (note: Note) => void;
  copyLink: (note: Note) => void;
  remove: (note: Note) => void;
};

/**
 * One note (N01; new component). A row 12 in on every side with the 12 corner — the pinned one on the faint accent
 * tint — so its avatar lines up with the text column: avatar 28, the author 14/20 500 (a grey pin after a pinned one;
 * "Edited", "Edited by {name}" or "No longer at {company}" beside it), the text 14/22, files, the task link. On the
 * right "Visible to {name}" when the person can read it, and ⋯ — whose items depend on who reads (N08–N08d). The
 * person's own view has no ⋯ (N15).
 */
export const NoteCard: React.FC<{
  note: Note;
  userId: string;
  personName: string;
  companyName: string;
  /** The reader may write about the person: pin, make a task. */
  canWrite: boolean;
  /** The person's own read-only view. */
  subjectView: boolean;
  query?: string;
  actions: NoteActions;
  highlight?: "added" | "link" | null;
  /** Drawn in place of the text while the note is edited (N09). */
  editor?: React.ReactNode;
}> = ({ note, userId, personName, companyName, canWrite, subjectView, query, actions, highlight, editor }) => {
  const t = useTranslations("notes");
  const author = note.author;
  const authorName = author?.name || t("list.formerColleague");
  const left = author ? !author.active : true;

  const textRef = React.useRef<HTMLDivElement>(null);
  const [folded, setFolded] = React.useState(true);
  const [overflows, setOverflows] = React.useState(false);
  React.useLayoutEffect(() => {
    const el = textRef.current;
    if (el) setOverflows(el.scrollHeight > FOLD_PX + 1);
  }, [note.body, editor]);

  // Copy link is everybody's who reads the tab, so a reader always has the menu; the person's own view has none (N15).
  const menu = !subjectView && !editor;
  const status = note.editedBy
    ? t("list.editedBy", { name: note.editedBy.name })
    : note.editedAt
      ? t("list.edited")
      : null;

  return (
    <article
      id={`note-${note.id}`}
      aria-label={authorName}
      className={cn(
        "note-r12 -mx-3 flex scroll-mt-24 gap-3 p-3",
        note.pinned && !query && "note-faint",
        highlight === "added" && "note-just-added",
        highlight === "link" && "note-from-link",
      )}
    >
      <PersonAvatar name={left ? null : authorName} avatarUrl={left ? null : author?.avatarUrl} size={28} />

      <div className="min-w-0 flex-1">
        <div className="flex h-5 min-w-0 items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="max-w-[440px] truncate text-body font-medium text-primary">{authorName}</span>
            </TooltipTrigger>
            <TooltipContent>{authorName}</TooltipContent>
          </Tooltip>
          {note.pinned && !query && (
            <Icon icon={PinIcon} size="sm" label={t("list.pinnedMark")} className="size-3.5 flex-none text-tertiary" />
          )}
          {author && left && (
            <span className="flex-none text-hint text-tertiary">
              {companyName ? t("list.noLongerAt", { company: companyName }) : t("list.noLongerHere")}
            </span>
          )}
          {status && <span className="flex-none text-hint text-tertiary">{status}</span>}
        </div>

        {editor ? (
          <div className="mt-1.5">{editor}</div>
        ) : (
          <>
            <div className="relative mt-0.5">
              <div
                ref={textRef}
                className={cn(folded && overflows && "overflow-hidden")}
                style={folded && overflows ? { maxHeight: FOLD_PX } : undefined}
              >
                <NoteBodyView body={note.body} query={query} />
              </div>
              {folded && overflows && (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-11 bg-linear-to-b from-transparent to-card" />
              )}
            </div>
            {folded && overflows && (
              <button
                type="button"
                onClick={() => setFolded(false)}
                className="mt-1.5 text-label font-medium text-accent hover:underline"
              >
                {t("list.showMore")}
              </button>
            )}
            <NoteFiles userId={userId} files={note.files} />
            {note.task && !subjectView && <TaskLinkChip task={note.task} />}
          </>
        )}
      </div>

      {!editor && (
        <div className="flex h-8 flex-none items-center gap-2 self-start">
          {note.visibleToSubject && !subjectView && (
            <span className="flex items-center gap-1 text-hint text-tertiary">
              <Icon icon={ViewIcon} size="sm" className="size-3.5" />
              {t("list.visibleTo", { name: personName })}
            </span>
          )}
          {menu && (
            <RowActionsMenu label={t("list.more")} className="w-60">
              {note.canChange && (
                <RowAction icon={<Icon icon={PencilEdit02Icon} size="sm" />} onClick={() => actions.edit(note)}>
                  {t("menu.edit")}
                </RowAction>
              )}
              {canWrite &&
                (note.pinned ? (
                  <RowAction icon={<Icon icon={PinOffIcon} size="sm" />} onClick={() => actions.pin(note, false)}>
                    {t("menu.unpin")}
                  </RowAction>
                ) : (
                  <RowAction icon={<Icon icon={PinIcon} size="sm" />} onClick={() => actions.pin(note, true)}>
                    {t("menu.pin")}
                  </RowAction>
                ))}
              {note.canChange &&
                (note.visibleToSubject ? (
                  <RowAction icon={<Icon icon={ViewOffSlashIcon} size="sm" />} onClick={() => actions.show(note, false)}>
                    {t("menu.hide", { name: personName })}
                  </RowAction>
                ) : (
                  <RowAction icon={<Icon icon={ViewIcon} size="sm" />} onClick={() => actions.show(note, true)}>
                    {t("menu.show", { name: personName })}
                  </RowAction>
                ))}
              {canWrite && !note.task && (
                <RowAction icon={<Icon icon={CheckmarkSquare02Icon} size="sm" />} onClick={() => actions.makeTask(note)}>
                  {t("menu.makeTask")}
                </RowAction>
              )}
              <RowAction icon={<Icon icon={Link01Icon} size="sm" />} onClick={() => actions.copyLink(note)}>
                {t("menu.copyLink")}
              </RowAction>
              {note.canChange && (
                <RowActionDestructive icon={<Icon icon={Delete02Icon} size="sm" />} onClick={() => actions.remove(note)}>
                  {t("menu.delete")}
                </RowActionDestructive>
              )}
            </RowActionsMenu>
          )}
        </div>
      )}
    </article>
  );
};
