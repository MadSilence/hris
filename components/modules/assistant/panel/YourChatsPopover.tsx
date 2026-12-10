"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { HistoryIcon, Search01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { cn } from "@/lib/cn";
import { byNewest } from "../store/chatStore";
import { useChatState } from "../state/AssistantProvider";
import { useChatDay } from "../state/useChatDay";
import { TabIcon } from "../chat/TabIcon";

/**
 * The header's clock: the person's chats, newest first, each with the tab it was about and its day, searchable by name;
 * a click opens one in the panel.
 */
export const YourChatsPopover: React.FC<{ activeId: string | null; onPick: (id: string) => void; buttonClass: string }> = ({
  activeId,
  onPick,
  buttonClass,
}) => {
  const t = useTranslations("assistant.panel");
  const { chats } = useChatState();
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const day = useChatDay();
  const q = query.trim().toLowerCase();
  const list = chats
    .filter((c) => c.messages.length > 0 && (!q || c.title.toLowerCase().includes(q)))
    .sort(byNewest);

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQuery("");
      }}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger aria-label={t("yourChats")} className={buttonClass}>
            <Icon icon={HistoryIcon} size="md" />
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent>{t("yourChats")}</TooltipContent>
      </Tooltip>
      <PopoverContent align="end" className="w-[400px] max-w-[calc(100vw-32px)] p-1.5">
        <label className="mb-1 flex h-9 items-center gap-2 rounded-control border border-strong px-2.5 focus-within:border-accent focus-within:shadow-focus">
          <Icon icon={Search01Icon} size="sm" className="text-tertiary" />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("search")}
            className="min-w-0 flex-1 bg-transparent text-body text-primary outline-none placeholder:text-disabled"
          />
        </label>
        <div className="flex max-h-80 flex-col overflow-y-auto">
          {list.length === 0 && (
            <p className="px-2.5 py-3 text-body text-tertiary">{q ? t("noMatches", { query: query.trim() }) : t("noChats")}</p>
          )}
          {list.map((chat) => (
            <button
              key={chat.id}
              type="button"
              onClick={() => {
                onPick(chat.id);
                setOpen(false);
              }}
              aria-current={chat.id === activeId || undefined}
              className={cn(
                "flex h-10 shrink-0 items-center gap-2.5 rounded-control px-2.5 text-left text-body outline-none hover:bg-subtle focus-visible:bg-subtle",
                chat.id === activeId ? "bg-accent-muted text-accent-text" : "text-primary",
              )}
            >
              <TabIcon origin={chat.origin} active={chat.id === activeId} />
              <span className="min-w-0 flex-1 truncate">{chat.title}</span>
              <span className={cn("shrink-0 text-hint text-tertiary", chat.id === activeId && "font-medium")}>{day(chat.updatedAt)}</span>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};
