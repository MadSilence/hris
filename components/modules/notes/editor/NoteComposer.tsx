"use client";

import { errorCodes } from "@/lib/errors/codes";
import * as React from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { EditorContent, useEditor } from "@tiptap/react";
import {
  Attachment01Icon,
  AtIcon,
  LeftToRightListBulletIcon,
  LeftToRightListNumberIcon,
  TextBoldIcon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { Switch } from "@/components/desact/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { HighlightedLabel } from "@/components/ui/Combobox";
import { ListError } from "@/components/ui/PeoplePicker";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { showError } from "@/lib/errors/errorToast";
import { cn } from "@/lib/cn";
import { formatBytes } from "@/lib/formatBytes";
import { NOTE_FILE_MAX_BYTES, type Note, type NoteFile } from "@/models/notes";
import { useNotePeople } from "../hooks/useNotesQueries";
import { FileChip } from "../view/NoteFiles";
import { noteExtensions, type MentionBridge, type MentionItem } from "./noteExtensions";
import { isEmptyNote, parseNote, type NoteNode } from "./noteDoc";

/** A file under the text while the note is written: uploading, uploaded, or refused in place. */
type Pending = {
  key: string;
  name: string;
  size: number;
  /** Set once it is stored. */
  id: string | null;
  progress: number;
  /** The refusal shown in place of the size; the note can still be added without it. */
  error: string | null;
  upload: Promise<void> | null;
};

export type ComposerSubmit = { body: string; visibleToSubject: boolean; fileIds: string[] };

/** What would be lost if the field closed now; `save` answers whether it was saved. */
export type NoteDraft = { save: () => Promise<boolean> };

/** The editor's height stops at ten lines and the text scrolls inside; the bar stays in view. */
const MAX_LINES_PX = 10 * 26;
/** "@" lists six and scrolls. */
const MENTION_ROWS = 6;

/**
 * The note field, always open: the text, then the files, then the bar — formatting, Mention and Attach on the left;
 * "Visible to {name}" and the primary button on the right. Enter adds, Shift+Enter breaks the line. Editing a note is
 * the same field in place, with Cancel and Save.
 */
export const NoteComposer: React.FC<{
  userId: string;
  /** The person's first name: "Write a note about Rūta", "Visible to Rūta". */
  personName: string;
  /** The note being edited; absent for a new note. */
  editing?: Note;
  onSubmit: (value: ComposerSubmit) => Promise<boolean>;
  onCancel?: () => void;
  /** Told of an unsaved draft, and of null once there is none. Stable: it is an effect's dependency. */
  onDraft?: (draft: NoteDraft | null) => void;
  autoFocus?: boolean;
  className?: string;
}> = ({ userId, personName, editing, onSubmit, onCancel, onDraft, autoFocus, className }) => {
  const t = useTranslations("notes");
  const { internalApiClient } = useAppDataContext();
  const fileInput = React.useRef<HTMLInputElement>(null);
  const [visible, setVisible] = React.useState(editing?.visibleToSubject ?? false);
  const [busy, setBusy] = React.useState(false);
  const [pending, setPending] = React.useState<Pending[]>(() =>
    (editing?.files ?? []).map((f) => ({ key: f.id, name: f.name, size: f.size, id: f.id, progress: 100, error: null, upload: null })),
  );
  // Written at once, not on the next render: a note is sent right after its last upload ends.
  const pendingRef = React.useRef(pending);
  const changeFiles = (change: (files: Pending[]) => Pending[]) => {
    pendingRef.current = change(pendingRef.current);
    setPending(pendingRef.current);
  };
  const visibleRef = React.useRef(visible);
  visibleRef.current = visible;

  // ── "@" ──
  const [mention, setMention] = React.useState<{ query: string; rect: DOMRect | null; command: (item: MentionItem) => void } | null>(null);
  const [active, setActive] = React.useState(0);
  const people = useNotePeople(userId, mention?.query ?? "", true, mention !== null);
  const candidates = React.useMemo(() => people.data ?? [], [people.data]);
  const listRef = React.useRef({ candidates, active, mention });
  listRef.current = { candidates, active, mention };
  const mentions = React.useRef<MentionBridge | null>(null);
  mentions.current = {
    show: (state) => {
      setMention(state);
      setActive(0);
    },
    keyDown: (event) => {
      const { candidates: list, active: at, mention: open } = listRef.current;
      if (!open) return false;
      if (event.key === "ArrowDown" && list.length > 0) {
        setActive((a) => (a + 1) % list.length);
        return true;
      }
      if (event.key === "ArrowUp" && list.length > 0) {
        setActive((a) => (a - 1 + list.length) % list.length);
        return true;
      }
      if (event.key === "Enter" || event.key === "Tab") {
        const person = list[at];
        if (person) open.command({ id: person.id, label: person.name });
        // With nobody matching, Enter keeps the text and does not add the note under the reader's hands.
        return true;
      }
      return false;
    },
  };

  // ── the keys ──
  const keys = React.useRef<{ submit: () => void; cancel?: () => void } | null>(null);
  const [extensions] = React.useState(() =>
    noteExtensions({ placeholder: t("composer.placeholder", { name: personName }), mentions, keys }),
  );
  const [initial] = React.useState(() => (editing ? parseNote(editing.body) : undefined));
  // The text as the editor itself writes it: a stored body differs from it in key order alone.
  const opened = React.useRef<string | null>(null);
  const [typed, setTyped] = React.useState(false);
  const editor = useEditor({
    onCreate: ({ editor: created }) => {
      opened.current = JSON.stringify(created.getJSON());
    },
    onUpdate: ({ editor: changed }) => {
      const doc = changed.getJSON() as NoteNode;
      setTyped(editing ? JSON.stringify(doc) !== opened.current : !isEmptyNote(doc));
    },
    extensions,
    content: initial as Record<string, unknown> | undefined,
    immediatelyRender: false,
    autofocus: autoFocus ? "end" : false,
    editorProps: {
      attributes: {
        class: "note-prose min-h-[52px] outline-none",
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": t("composer.label", { name: personName }),
      },
    },
  });

  const reset = (sent: Pending[]) => {
    editor?.commands.clearContent(true);
    changeFiles((files) => files.filter((f) => !sent.some((s) => s.key === f.key)));
    setVisible(false);
  };
  const uploading = () => pendingRef.current.flatMap((p) => p.upload ?? []);

  const submit = async (): Promise<boolean> => {
    if (!editor || busy) return false;
    setBusy(true);
    try {
      // An upload still running is waited for, one added meanwhile included; what is typed until then goes with the note.
      for (let running = uploading(); running.length > 0; running = uploading()) await Promise.all(running);
      const doc = editor.getJSON() as NoteNode;
      const sent = pendingRef.current;
      const fileIds = sent.filter((p) => p.id && !p.error).map((p) => p.id as string);
      if (isEmptyNote(doc) && fileIds.length === 0) {
        editor.commands.focus();
        return false;
      }
      // Read-only for the save itself: the field is cleared after it.
      editor.setEditable(false, false);
      const ok = await onSubmit({ body: JSON.stringify(doc), visibleToSubject: visibleRef.current, fileIds });
      editor.setEditable(true, false);
      if (ok && !editing) {
        reset(sent);
        editor.commands.focus();
      }
      return ok;
    } finally {
      editor.setEditable(true, false);
      setBusy(false);
    }
  };
  keys.current = { submit: () => void submit(), cancel: onCancel };

  // ── what would be lost ──
  const [first] = React.useState(() => ({
    visible: editing?.visibleToSubject ?? false,
    files: (editing?.files ?? []).map((f) => f.id).join(),
  }));
  const filesChanged = pending.map((p) => p.key).join() !== first.files;
  const dirty = typed || filesChanged || (Boolean(editing) && visible !== first.visible);
  const submitRef = React.useRef(submit);
  submitRef.current = submit;
  React.useEffect(() => {
    if (!dirty || !onDraft) return;
    onDraft({ save: () => submitRef.current() });
    return () => onDraft(null);
  }, [dirty, onDraft]);

  // ── files ──
  const addFiles = (list: FileList | File[]) => {
    for (const file of Array.from(list)) {
      const key = `${file.name}-${file.size}-${Math.random().toString(36).slice(2)}`;
      if (file.size > NOTE_FILE_MAX_BYTES) {
        changeFiles((p) => [...p, { key, name: file.name, size: file.size, id: null, progress: 0, error: t("composer.tooLarge"), upload: null }]);
        continue;
      }
      const form = new FormData();
      form.append("file", file);
      const update = (patch: Partial<Pending>) => changeFiles((p) => p.map((x) => (x.key === key ? { ...x, ...patch } : x)));
      const upload = internalApiClient
        .upload<NoteFile>(`/users/${userId}/notes/files`, form, (progress) => update({ progress }))
        .then((stored) => update({ id: stored.id, progress: 100, upload: null }))
        .catch((error: unknown) => {
          const code = (error as { code?: string })?.code;
          update({ error: code === errorCodes.personNote.NOTE_FILE_TOO_LARGE ? t("composer.tooLarge") : t("composer.notAdded"), upload: null });
          if (code !== errorCodes.personNote.NOTE_FILE_TOO_LARGE) showError(error);
        });
      changeFiles((p) => [...p, { key, name: file.name, size: file.size, id: null, progress: 0, error: null, upload }]);
    }
  };

  const tool = (icon: IconSvgElement, label: string, run: () => void, on = false) => (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={label}
          aria-pressed={on || undefined}
          onMouseDown={(e) => e.preventDefault()}
          onClick={run}
          className={cn("text-secondary hover:bg-subtle hover:text-primary", on && "bg-mist text-primary")}
        >
          <Icon icon={icon} size="sm" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );

  return (
    <div
      className={cn("rounded-card border border-divider bg-card px-5 pt-4 pb-3", className)}
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes("Files")) e.preventDefault();
      }}
      onDrop={(e) => {
        if (e.dataTransfer.files.length === 0) return;
        e.preventDefault();
        addFiles(e.dataTransfer.files);
      }}
    >
      <div className="flex flex-col gap-1.5">
        <div className="overflow-y-auto" style={{ maxHeight: MAX_LINES_PX }} onClick={() => editor?.commands.focus()}>
          <EditorContent editor={editor} />
        </div>

        {pending.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {pending.map((p) => (
              <FileChip
                key={p.key}
                name={p.name}
                error={Boolean(p.error)}
                meta={p.error ?? (p.id ? formatBytes(p.size) : t("composer.uploading", { percent: p.progress }))}
                onRemove={() => changeFiles((list) => list.filter((x) => x.key !== p.key))}
                removeLabel={t("composer.removeFile", { name: p.name })}
              />
            ))}
          </div>
        )}

        <div className="flex items-center gap-3">
          <div role="toolbar" aria-label={t("composer.toolbar")} className="flex items-center gap-0.5">
            {tool(TextBoldIcon, t("composer.bold"), () => editor?.chain().focus().toggleBold().run(), editor?.isActive("bold"))}
            {tool(LeftToRightListBulletIcon, t("composer.list"), () => editor?.chain().focus().toggleBulletList().run(), editor?.isActive("bulletList"))}
            {tool(LeftToRightListNumberIcon, t("composer.numberedList"), () => editor?.chain().focus().toggleOrderedList().run(), editor?.isActive("orderedList"))}
            {tool(AtIcon, t("composer.mention"), () => editor?.chain().focus().insertContent(" @").run())}
            {tool(Attachment01Icon, t("composer.attach"), () => fileInput.current?.click())}
          </div>
          <input
            ref={fileInput}
            type="file"
            multiple
            className="hidden"
            aria-hidden
            tabIndex={-1}
            onChange={(e) => {
              if (e.target.files) addFiles(e.target.files);
              e.target.value = "";
            }}
          />
          <div className="ml-auto flex items-center gap-5">
            <label className="flex cursor-pointer items-center gap-2 text-label font-medium text-secondary">
              <Switch checked={visible} onCheckedChange={setVisible} />
              {t("composer.visibleTo", { name: personName })}
            </label>
            {editing ? (
              <div className="flex items-center gap-2">
                <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
                  {t("composer.cancel")}
                </Button>
                <Button type="button" size="sm" loading={busy} onClick={() => void submit()}>
                  {t("composer.save")}
                </Button>
              </div>
            ) : (
              <Button type="button" size="sm" loading={busy} onClick={() => void submit()}>
                {t("composer.add")}
              </Button>
            )}
          </div>
        </div>
      </div>

      {mention &&
        mention.rect &&
        createPortal(
          <div
            role="listbox"
            aria-label={t("composer.mentionList")}
            className="fixed z-50 flex w-72 flex-col overflow-y-auto rounded-popover border border-divider bg-overlay p-1 shadow-popover"
            style={{ top: mention.rect.bottom + 6, left: mention.rect.left, maxHeight: MENTION_ROWS * 46 + 8 }}
          >
            {people.isError && !people.data ? (
              // Kept from the press, or the editor loses its place and the list closes before Retry is clicked.
              <div onMouseDown={(e) => e.preventDefault()}>
                <ListError onRetry={() => void people.refetch()} />
              </div>
            ) : candidates.length === 0 && !people.isFetching ? (
              <p className="px-2 py-2 text-body text-tertiary">{t("composer.noOneCalled", { query: mention.query })}</p>
            ) : (
              candidates.map((person, index) => (
                <button
                  key={person.id}
                  type="button"
                  role="option"
                  aria-selected={index === active}
                  onMouseEnter={() => setActive(index)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    mention.command({ id: person.id, label: person.name });
                  }}
                  className={cn(
                    "flex min-h-[46px] w-full items-center gap-2.5 rounded-control px-2 py-1 text-left",
                    index === active ? "bg-subtle" : "hover:bg-subtle",
                  )}
                >
                  <PersonAvatar name={person.name} avatarUrl={person.avatarUrl} size={24} />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-body text-primary">
                      <HighlightedLabel text={person.name} query={mention.query} />
                    </span>
                    {(person.jobTitle || person.officeName) && (
                      <span className="truncate text-hint text-tertiary">
                        {[person.jobTitle, person.officeName].filter(Boolean).join(" · ")}
                      </span>
                    )}
                  </span>
                </button>
              ))
            )}
          </div>,
          document.body,
        )}
    </div>
  );
};
