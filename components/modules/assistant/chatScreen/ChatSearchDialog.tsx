"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Folder01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { Dialog, DialogContent, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { NoResults } from "@/components/feedback/EmptyState";
import { cn } from "@/lib/cn";
import type { Chat, ChatOrigin } from "@/models/assistant";
import { byNewest } from "../store/chatStore";
import { useChatState } from "../state/AssistantProvider";
import { useChatDay } from "../state/useChatDay";
import { TabIcon } from "../chat/TabIcon";
import { usePageName } from "../chat/contextWords";

/** The tabs offered as chips, after All; a chat from any other tab is found under All. */
const CHIP_ORDER: ChatOrigin[] = ["chat", "people", "reports", "documents", "home"];
const RECENT_COUNT = 8;

/** Each message's words. */
const messagesOf = (chat: Chat) =>
  chat.messages
    .map((m) =>
      m.role === "me"
        ? m.text
        : m.role === "noddo"
          ? m.blocks.map((b) => (b.kind === "text" ? b.text : b.kind === "people" ? b.people.map((p) => p.name).join(" ") : "")).join(" ")
          : "",
    )
    .join("\n");

/** Everything a chat says, for matching: its name, then its messages. */
const textOf = (chat: Chat) => `${chat.title}\n${messagesOf(chat)}`;

/** The line to show under a match: the first place the words appear in a message, a little either side. */
const snippetOf = (chat: Chat, needle: string) => {
  if (chat.title.toLocaleLowerCase().includes(needle)) return null;
  // The messages only: the name is already the row's first line.
  const text = messagesOf(chat).replace(/\s+/g, " ");
  const at = text.toLocaleLowerCase().indexOf(needle);
  if (at < 0) return null;
  const start = Math.max(0, at - 30);
  return `${start > 0 ? "…" : ""}${text.slice(start, at + needle.length + 60)}`;
};

/** The words found, marked; matched without regard to case. */
const Highlight: React.FC<{ text: string; needle: string }> = ({ text, needle }) => {
  if (!needle) return <>{text}</>;
  const lower = text.toLocaleLowerCase();
  const parts: React.ReactNode[] = [];
  let from = 0;
  for (let at = lower.indexOf(needle); at >= 0; at = lower.indexOf(needle, from)) {
    if (at > from) parts.push(text.slice(from, at));
    parts.push(
      <mark key={at} className="rounded-glyph bg-accent-muted text-accent-text">
        {text.slice(at, at + needle.length)}
      </mark>,
    );
    from = at + needle.length;
  }
  parts.push(text.slice(from));
  return <>{parts}</>;
};

/**
 * Search chats: a window over the screen. Before anything is typed, the latest chats; typing, the chats whose name or
 * messages hold the words, filtered by the tab they came from — each with its folder, its tab and its day. Enter opens
 * the first; Esc closes.
 */
export const ChatSearchDialog: React.FC<{ open: boolean; onOpenChange: (open: boolean) => void; onPick: (id: string) => void }> = ({
  open,
  onOpenChange,
  onPick,
}) => {
  const t = useTranslations("assistant.chatScreen.search");
  const pageName = usePageName();
  const day = useChatDay();
  const { chats, folders } = useChatState();
  const [query, setQuery] = React.useState("");
  const [tab, setTab] = React.useState<ChatOrigin | null>(null);
  const [active, setActive] = React.useState(0);

  React.useEffect(() => {
    if (!open) {
      setQuery("");
      setTab(null);
    }
  }, [open]);

  const needle = query.trim().toLocaleLowerCase();
  const spoken = chats.filter((c) => c.messages.length > 0).sort(byNewest);
  const list = (needle ? spoken.filter((c) => textOf(c).toLocaleLowerCase().includes(needle)) : spoken.slice(0, RECENT_COUNT)).filter(
    (c) => !tab || c.origin === tab,
  );
  React.useEffect(() => setActive(0), [needle, tab]);

  const pick = (chat: Chat | undefined) => {
    if (!chat) return;
    onPick(chat.id);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby={undefined} hideClose className="top-[12vh] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-[640px]">
        <DialogTitle className="sr-only">{t("label")}</DialogTitle>
        <div className="flex h-14 items-center gap-3 border-b border-divider px-4">
          <Icon icon={Search01Icon} size="md" className="text-tertiary" />
          <input
            autoFocus
            value={query}
            aria-label={t("label")}
            placeholder={t("placeholder")}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setActive((i) => Math.min(i + 1, list.length - 1));
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                setActive((i) => Math.max(i - 1, 0));
              } else if (event.key === "Enter") {
                event.preventDefault();
                pick(list[active]);
              }
            }}
            className="min-w-0 flex-1 bg-transparent text-body text-primary outline-none placeholder:text-tertiary"
          />
          <kbd className="rounded-tag border border-divider px-1.5 font-sans text-hint text-tertiary">{t("esc")}</kbd>
        </div>
        <div className="flex flex-wrap items-center gap-2 px-4 pt-3">
          {[null, ...CHIP_ORDER].map((origin) => (
            <button
              key={origin ?? "all"}
              type="button"
              aria-pressed={tab === origin}
              onClick={() => setTab(origin)}
              className={cn(
                "h-7 rounded-pill border border-field px-3 text-label outline-none focus-visible:shadow-focus",
                tab === origin ? "bg-accent-muted text-accent-text" : "text-secondary hover:bg-subtle",
              )}
            >
              {origin ? pageName(origin) : t("all")}
            </button>
          ))}
        </div>
        {needle && list.length > 0 && <p className="px-4 pt-3 text-hint text-tertiary">{t("count", { count: list.length })}</p>}
        <div className="max-h-[420px] overflow-y-auto p-2">
          {!needle && list.length > 0 && <p className="px-2 pt-1 pb-1.5 text-hint font-medium text-tertiary">{t("recent")}</p>}
          {needle && list.length === 0 ? (
            <NoResults variant="panel" />
          ) : (
            <ul role="listbox" aria-label={t("label")} className="flex flex-col">
              {list.map((chat, i) => {
                const snippet = needle ? snippetOf(chat, needle) : null;
                const folder = chat.folderId ? folders.find((f) => f.id === chat.folderId) : undefined;
                return (
                  <li
                    key={chat.id}
                    role="option"
                    aria-selected={i === active}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => pick(chat)}
                    className={cn("flex cursor-pointer items-start gap-3 rounded-control px-2 py-2", i === active && "bg-subtle")}
                  >
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="min-w-0 truncate text-body text-primary">
                          <Highlight text={chat.title} needle={needle} />
                        </span>
                        {folder && (
                          <span className="flex min-w-0 shrink-0 items-center gap-1 text-hint text-tertiary">
                            <Icon icon={Folder01Icon} size="sm" className="size-3.5" />
                            <span className="max-w-32 truncate">{folder.name}</span>
                          </span>
                        )}
                        <span className="flex shrink-0 items-center gap-1 rounded-tag bg-mist py-0.5 pr-2 pl-1 text-hint text-secondary">
                          <TabIcon origin={chat.origin} className="size-4 bg-transparent" />
                          {pageName(chat.origin)}
                        </span>
                      </span>
                      {snippet && (
                        <span className="truncate text-label font-normal text-tertiary">
                          <Highlight text={snippet} needle={needle} />
                        </span>
                      )}
                    </span>
                    <span className="shrink-0 pt-0.5 text-hint text-tertiary">{day(chat.updatedAt)}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
