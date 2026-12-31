"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useEditorState, type Editor } from "@tiptap/react";
import {
  ArrowDown01Icon,
  HighlighterIcon,
  LeftToRightListBulletIcon,
  LeftToRightListNumberIcon,
  Redo03Icon,
  SolidLine01Icon,
  Table01Icon,
  TextBoldIcon,
  TextItalicIcon,
  TextUnderlineIcon,
  Undo03Icon,
} from "@hugeicons/core-free-icons";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/desact/dropdown-menu";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { cn } from "@/lib/cn";
import { insertPageBreak } from "./textCommands";

const STYLES = [
  { id: "titleStyle", level: 1, look: "font-heading text-page-title" },
  { id: "headingStyle", level: 2, look: "text-section-title" },
  { id: "smallHeadingStyle", level: 3, look: "text-record font-semibold" },
  { id: "textStyle", level: null, look: "text-body" },
] as const;

const Tool: React.FC<{ icon: IconSvgElement; label: string; on?: boolean; off?: boolean; onPress: () => void }> = ({ icon, label, on, off, onPress }) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    aria-pressed={on}
    disabled={off}
    // The text keeps its selection.
    onMouseDown={(event) => event.preventDefault()}
    onClick={onPress}
    className={cn(
      "flex size-[34px] shrink-0 items-center justify-center rounded-control outline-none focus-visible:shadow-focus disabled:text-disabled",
      on ? "bg-accent-subtle text-accent-text" : "text-secondary enabled:hover:bg-subtle enabled:hover:text-primary",
    )}
  >
    <Icon icon={icon} className="size-[18px]" />
  </button>
);

const Rule = () => <span aria-hidden className="mx-1 h-5 w-px shrink-0 bg-divider" />;

export const TextTools: React.FC<{ editor: Editor }> = ({ editor }) => {
  const t = useTranslations("documentTemplates.tools");
  const is = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      undo: e.can().undo(),
      redo: e.can().redo(),
      level: ([1, 2, 3] as const).find((level) => e.isActive("heading", { level })) ?? null,
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      highlight: e.isActive("highlight"),
      bullets: e.isActive("bulletList"),
      numbers: e.isActive("orderedList"),
      table: e.isActive("table"),
    }),
  });
  const run = () => editor.chain().focus();
  const style = STYLES.find((s) => s.level === is.level) ?? STYLES[3];

  return (
    <div role="toolbar" aria-label={t("label")} className="flex h-12 w-full items-center gap-1 overflow-hidden rounded-tint bg-card px-2 shadow-bar">
      <Tool icon={Undo03Icon} label={t("undo")} off={!is.undo} onPress={() => run().undo().run()} />
      <Tool icon={Redo03Icon} label={t("redo")} off={!is.redo} onPress={() => run().redo().run()} />
      <Rule />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={t("style")}
            className="flex h-[34px] w-[148px] shrink-0 items-center justify-between rounded-control px-3 text-body font-medium text-primary outline-none hover:bg-subtle focus-visible:shadow-focus"
          >
            <span className="truncate">{t(style.id)}</span>
            <Icon icon={ArrowDown01Icon} className="size-3.5" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-[232px]" onCloseAutoFocus={(event) => event.preventDefault()}>
          {STYLES.map((s) => (
            <DropdownMenuItem
              key={s.id}
              className={cn("h-auto py-2", s === style && "bg-accent-subtle")}
              onSelect={() => (s.level === null ? run().setParagraph().run() : run().setHeading({ level: s.level }).run())}
            >
              <span className={cn("text-primary", s.look)}>{t(s.id)}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <Rule />
      <Tool icon={TextBoldIcon} label={t("bold")} on={is.bold} onPress={() => run().toggleBold().run()} />
      <Tool icon={TextItalicIcon} label={t("italic")} on={is.italic} onPress={() => run().toggleItalic().run()} />
      <Tool icon={TextUnderlineIcon} label={t("underline")} on={is.underline} onPress={() => run().toggleUnderline().run()} />
      <Tool icon={HighlighterIcon} label={t("highlight")} on={is.highlight} onPress={() => run().toggleHighlight().run()} />
      <Rule />
      <Tool icon={LeftToRightListBulletIcon} label={t("bullets")} on={is.bullets} onPress={() => run().toggleBulletList().run()} />
      <Tool icon={LeftToRightListNumberIcon} label={t("numbers")} on={is.numbers} onPress={() => run().toggleOrderedList().run()} />
      {is.table ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={t("table")}
              title={t("table")}
              className="flex size-[34px] shrink-0 items-center justify-center rounded-control bg-accent-subtle text-accent-text outline-none focus-visible:shadow-focus"
            >
              <Icon icon={Table01Icon} className="size-[18px]" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-[200px]" onCloseAutoFocus={(event) => event.preventDefault()}>
            <DropdownMenuItem onSelect={() => run().addRowAfter().run()}>{t("addRow")}</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => run().addColumnAfter().run()}>{t("addColumn")}</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => run().deleteRow().run()}>{t("removeRow")}</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => run().deleteColumn().run()}>{t("removeColumn")}</DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onSelect={() => run().deleteTable().run()}>{t("removeTable")}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <Tool icon={Table01Icon} label={t("table")} onPress={() => run().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} />
      )}
      <Tool icon={SolidLine01Icon} label={t("divider")} onPress={() => run().setHorizontalRule().run()} />
      <Rule />
      <button
        type="button"
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => insertPageBreak(editor)}
        className="h-[34px] shrink-0 rounded-control px-3 text-label text-secondary outline-none hover:bg-subtle hover:text-primary focus-visible:shadow-focus"
      >
        {t("newPage")}
      </button>
    </div>
  );
};
