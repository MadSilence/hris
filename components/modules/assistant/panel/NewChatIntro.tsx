"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { AiMagicIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { useDateFormatter } from "@/lib/date";
import type { ChatContext, ChatOrigin } from "../model/types";
import { byNewest } from "../store/chatStore";
import { useChatState } from "../state/AssistantProvider";
import { useIdeas, usePageName } from "../chat/contextWords";

/** An empty panel: the last chats to go back to, then what noddo can do on this page, and three ideas. */
export const NewChatIntro: React.FC<{
  context: ChatContext | null;
  origin: ChatOrigin;
  onPickChat: (id: string) => void;
  onIdea: (text: string) => void;
}> = ({ context, origin, onPickChat, onIdea }) => {
  const t = useTranslations("assistant");
  const { chats } = useChatState();
  const pageName = usePageName();
  const ideas = useIdeas()(context, origin);
  const format = useDateFormatter();
  const recent = chats.filter((c) => c.messages.length > 0).sort(byNewest).slice(0, 3);
  const selection = context?.kind === "selection" ? context : null;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 pt-4 pb-6">
      {recent.length > 0 && !selection && (
        <section className="flex flex-col gap-1">
          <h3 className="text-hint text-tertiary">{t("panel.recent")}</h3>
          {recent.map((chat) => (
            <button
              key={chat.id}
              type="button"
              onClick={() => onPickChat(chat.id)}
              className="-mx-2 flex h-9 items-center gap-2.5 rounded-control px-2 text-left outline-none hover:bg-subtle focus-visible:shadow-focus"
            >
              <span className="flex size-6 shrink-0 items-center justify-center rounded-pill bg-mist">
                <Icon icon={AiMagicIcon} size="sm" className="size-3 text-tertiary" />
              </span>
              <span className="min-w-0 flex-1 truncate text-body text-primary">{chat.title}</span>
              <span className="shrink-0 text-hint text-tertiary">{format(chat.updatedAt, { style: "medium", hideYear: true })}</span>
            </button>
          ))}
        </section>
      )}
      <div className="mt-auto flex flex-col items-center gap-3 pt-8 text-center">
        <span className="flex size-14 items-center justify-center rounded-card bg-accent-subtle">
          <Icon icon={AiMagicIcon} size="lg" className="size-8 text-accent" />
        </span>
        <h2 className="text-dialog-title text-primary">
          {selection
            ? t("intro.selectionTitle", { noun: selection.noun, count: selection.count })
            : t("intro.askAbout", { page: pageName(context?.kind === "page" ? context.page : origin) })}
        </h2>
        <p className="max-w-80 text-body text-tertiary">
          {selection ? t("intro.selectionLine", { noun: selection.noun }) : t("intro.sees")}
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          {ideas.map((idea) => (
            <button
              key={idea}
              type="button"
              onClick={() => onIdea(idea)}
              className="h-8 rounded-pill border border-field bg-card px-3 text-label text-secondary outline-none hover:bg-subtle hover:text-primary focus-visible:shadow-focus"
            >
              {idea}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
