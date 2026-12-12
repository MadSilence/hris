"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { ArrowUp02Icon, Search01Icon, SparklesIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { useGlobalSearch } from "@/components/modules/search/hooks";
import { NEEDS_ACTION_INBOX_HREF } from "@/components/modules/notifications/utils/inboxFilters";
import { cn } from "@/lib/cn";
import { useRequestTimeOff } from "./HomeRequestTimeOff";
import {
  AttachButton,
  FileChip,
  MicButton,
  VoiceControls,
  useAssistant,
  useAssistantShown,
  useVoice,
  type AttachedFile,
} from "@/components/modules/assistant";

/** Six lines of 26 px, then the text scrolls inside. */
const MAX_TEXT_HEIGHT = 156;

type Row = { key: string; group: "people" | "do" | "ask"; label: string; detail?: string | null; avatarUrl?: string | null; run: () => void };

const initialsOf = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join("") || "?";

/**
 * The box next to the greeting: ask, search or tell noddo what to do. Focused, it takes the whole greeting row and
 * grows upward; the greeting fades meanwhile (`onOpenChange`), and what it finds opens under it. The greeting row must
 * be `relative`. People are quick search's, Do is Home's own actions, *Ask noddo* opens the Chat screen with the
 * question. Open, it is the AI box every AI field shares — "+" bottom left, the microphone beside Send, no spark inside.
 * `/` focuses it from anywhere on Home; Esc closes it and keeps the text. Where there is no assistant for the person it
 * only searches: no asking row, no question chips, no files, and Enter opens what it found.
 */
export const AiBox: React.FC<{ onEditHome?: () => void; onOpenChange?: (open: boolean) => void; className?: string }> = ({
  onEditHome,
  onOpenChange,
  className,
}) => {
  const t = useTranslations("home");
  const router = useRouter();
  const { userId } = useCurrentUser();
  const requestTimeOff = useRequestTimeOff();
  const [open, setOpen] = useState(false);
  // The greeting fades while the box is open.
  useEffect(() => onOpenChange?.(open), [open, onOpenChange]);
  const [text, setText] = useState("");
  const [files, setFiles] = useState<AttachedFile[]>([]);
  const voice = useVoice(text, setText, useLocale());
  const { askInChat } = useAssistant();
  const asking = useAssistantShown();
  const [active, setActive] = useState(-1);
  const area = useRef<HTMLTextAreaElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const listId = useId();
  const search = useGlobalSearch(text, []);
  const term = text.trim();

  // "/" focuses the box, unless the reader is already typing somewhere.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))) return;
      event.preventDefault();
      setOpen(true);
      area.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Clicking away closes it; the text stays.
  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (root.current && !root.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  // The textarea grows with its text, up to six lines.
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_TEXT_HEIGHT)}px`;
  }, [text, open]);

  const ask = () => {
    if (!asking || (!term && files.length === 0)) return;
    askInChat(term, files);
    setText("");
    setFiles([]);
  };

  const actions = useMemo(
    () =>
      [
        requestTimeOff ? { key: "request", label: t("ai.actions.requestTimeOff"), run: requestTimeOff } : null,
        { key: "whos-out", label: t("ai.actions.whosOut"), run: () => router.push("/calendar") },
        userId ? { key: "my-time-off", label: t("ai.actions.myTimeOff"), run: () => router.push(`/organization/people/${userId}/time-off`) } : null,
        { key: "my-tasks", label: t("ai.actions.myTasks"), run: () => router.push("/tasks") },
        { key: "inbox", label: t("ai.actions.inbox"), run: () => router.push(NEEDS_ACTION_INBOX_HREF) },
        onEditHome ? { key: "edit-home", label: t("ai.actions.editHome"), run: onEditHome } : null,
      ].filter((a): a is { key: string; label: string; run: () => void } => a !== null),
    [requestTimeOff, router, t, userId, onEditHome],
  );

  const rows: Row[] = useMemo(() => {
    if (term.length < 2) return [];
    const needle = term.toLocaleLowerCase();
    const people = (search.groups.find((g) => g.kind === "PEOPLE")?.items ?? []).slice(0, 4).map(
      (item): Row => ({
        key: `person-${item.id}`,
        group: "people",
        label: item.title,
        detail: item.subtitle,
        avatarUrl: item.avatarUrl,
        run: () => router.push(`/organization/people/${item.id}/personal`),
      }),
    );
    const doing = actions
      .filter((a) => a.label.toLocaleLowerCase().includes(needle))
      .map((a): Row => ({ key: `do-${a.key}`, group: "do", label: a.label, run: a.run }));
    const askRow: Row[] = asking ? [{ key: "ask", group: "ask", label: t("ai.askRow", { text: term }), run: ask }] : [];
    return [...people, ...doing, ...askRow];
    // `ask` is stable in what it does; leaving it out keeps the list from rebuilding on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [term, search.groups, actions, router, t, asking]);

  const close = () => {
    setOpen(false);
    setActive(-1);
  };

  const runRow = (row: Row) => {
    close();
    row.run();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      area.current?.blur();
      return;
    }
    if (event.key === "ArrowDown" && rows.length > 0) {
      event.preventDefault();
      setActive((i) => (i + 1) % rows.length);
      return;
    }
    if (event.key === "ArrowUp" && rows.length > 0) {
      event.preventDefault();
      setActive((i) => (i <= 0 ? rows.length - 1 : i - 1));
      return;
    }
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (active >= 0 && rows[active]) runRow(rows[active]);
      else if (!asking) {
        if (rows[0]) runRow(rows[0]);
      } else if (term || files.length > 0) {
        close();
        ask();
      }
    }
  };

  const chip = (label: string, onClick: () => void) => (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex h-8 shrink-0 items-center rounded-pill border border-field bg-transparent text-secondary hover:border-strong hover:text-primary",
        open ? "px-3 text-label leading-5" : "px-2.5 text-hint leading-5 font-medium",
      )}
    >
      {label}
    </button>
  );

  const send = (
    <button
      type="button"
      aria-label={t("ai.send")}
      onClick={() => {
        if (active >= 0 && rows[active]) runRow(rows[active]);
        else if (term || files.length > 0) ask();
      }}
      className="flex size-10 shrink-0 items-center justify-center rounded-tint bg-accent text-on-accent hover:bg-accent-hover"
    >
      <Icon icon={ArrowUp02Icon} size="md" />
    </button>
  );

  const groups: { id: Row["group"]; label: string }[] = [
    { id: "people", label: t("ai.groups.people") },
    { id: "do", label: t("ai.groups.do") },
    { id: "ask", label: t("ai.groups.ask") },
  ];
  const peopleFound = rows.some((r) => r.group === "people");
  const doFound = rows.some((r) => r.group === "do");

  return (
    // Open, the box leaves its own place for the greeting row's: the root stops being the box's frame.
    <div ref={root} className={cn("h-14 w-[520px] max-w-full shrink-0", !open && "relative", className)}>
      <div
        className={cn(
          "absolute bottom-0 z-20 flex flex-col bg-card",
          open
            ? "inset-x-0 gap-2.5 rounded-panel border border-accent-ring pt-4 pr-2.5 pb-2.5 pl-[18px] shadow-popover"
            : "right-0 h-14 w-full flex-row items-center gap-3 rounded-ai-box py-0 pr-2 pl-[18px] shadow-ai-box",
        )}
      >
        {!open && <Icon icon={asking ? SparklesIcon : Search01Icon} size="md" className="shrink-0 text-accent" />}
        <div className={cn("flex min-w-0 items-start gap-3", open ? "w-full pt-0.5" : "flex-1")}>
          <textarea
            ref={area}
            rows={1}
            value={text}
            aria-label={asking ? t("ai.label") : t("ai.searchLabel")}
            placeholder={asking ? t("ai.placeholder") : t("ai.searchLabel")}
            role="combobox"
            aria-expanded={open && rows.length > 0}
            aria-controls={listId}
            aria-activedescendant={active >= 0 && rows[active] ? `${listId}-${rows[active].key}` : undefined}
            onFocus={() => setOpen(true)}
            onChange={(event) => {
              setText(event.target.value);
              setActive(-1);
            }}
            onKeyDown={onKeyDown}
            className={cn(
              "min-w-0 flex-1 resize-none bg-transparent text-primary outline-none placeholder:text-tertiary",
              open ? "text-home-input" : "py-0.5 text-body",
            )}
          />
        </div>
        {open ? (
          <>
            {files.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {files.map((file, i) => (
                  <FileChip key={`${file.name}-${i}`} file={file} onRemove={() => setFiles(files.filter((_, j) => j !== i))} />
                ))}
              </div>
            )}
            <div className="-ml-2 flex items-center gap-2">
              {asking && (
                <AttachButton
                  onFiles={(list) => setFiles((current) => [...current, ...Array.from(list).map((f) => ({ name: f.name, size: f.size, type: f.type }))])}
                />
              )}
              <span className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                {requestTimeOff && chip(t("ai.chips.requestTimeOff"), () => { close(); requestTimeOff(); })}
                {asking && chip(t("ai.chips.whosOutFriday"), () => setText(t("ai.chips.whosOutFriday")))}
                {asking && chip(t("ai.chips.myBalance"), () => setText(t("ai.chips.myBalance")))}
              </span>
              <span className="flex shrink-0 items-center">
                {voice.listening ? (
                  <VoiceControls voice={voice} />
                ) : (
                  <>
                    <MicButton supported={voice.supported} onClick={voice.start} />
                    {asking && <span className="ml-2">{send}</span>}
                  </>
                )}
              </span>
            </div>
          </>
        ) : (
          <>
            {requestTimeOff && chip(t("ai.chips.requestTimeOff"), requestTimeOff)}
            {asking && send}
          </>
        )}
      </div>
            {open && term.length >= 2 && (
              <ul
                id={listId}
                role="listbox"
                className="absolute inset-x-0 top-full z-30 mt-2 flex max-h-[360px] flex-col gap-1 overflow-y-auto rounded-popover border border-divider bg-overlay p-2 shadow-popover"
              >
                {!peopleFound && !doFound && !search.isLoading && (
                  <li className="px-2 py-1 text-label text-tertiary">{t("ai.noResults", { text: term })}</li>
                )}
                {groups.map((group) => {
                  const inGroup = rows.filter((r) => r.group === group.id);
                  if (inGroup.length === 0) return null;
                  return (
                    <li key={group.id} className="flex flex-col">
                      <p className="px-2 pt-1 pb-0.5 text-hint font-semibold text-tertiary">{group.label}</p>
                      <ul className="flex flex-col">
                        {inGroup.map((row) => {
                          const index = rows.indexOf(row);
                          return (
                            <li
                              key={row.key}
                              id={`${listId}-${row.key}`}
                              role="option"
                              aria-selected={index === active}
                              onMouseEnter={() => setActive(index)}
                              onMouseDown={(event) => {
                                event.preventDefault();
                                runRow(row);
                              }}
                              className={cn(
                                "flex cursor-pointer items-center gap-2.5 rounded-control px-2 py-1.5 text-body",
                                index === active ? "bg-subtle" : "hover:bg-subtle",
                              )}
                            >
                              {row.group === "people" && (
                                <Avatar className="size-6">
                                  {row.avatarUrl && <AvatarImage src={row.avatarUrl} alt="" />}
                                  <AvatarFallback name={row.label}>{initialsOf(row.label)}</AvatarFallback>
                                </Avatar>
                              )}
                              <span className="truncate text-primary">{row.label}</span>
                              {row.detail && <span className="truncate text-hint text-tertiary">{row.detail}</span>}
                            </li>
                          );
                        })}
                      </ul>
                    </li>
                  );
                })}
              </ul>
            )}
    </div>
  );
};
