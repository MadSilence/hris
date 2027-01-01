"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { AiMagicIcon, ArrowUpRight01Icon, BubbleChatAddIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { cn } from "@/lib/cn";
import { useAssistant } from "@/components/providers/AssistantContext";
import { useChatSession } from "../state/useChatSession";
import { AiField, useAiFieldState } from "../field/AiField";
import { ChatThread } from "../chat/ChatThread";
import { useContextLabel } from "../chat/contextWords";
import { ChatTitle } from "../chat/ChatTitle";
import { LimitNote } from "../chat/answers";
import type { AttachedFile } from "@/models/assistant";
import { NewChatIntro } from "./NewChatIntro";
import { YourChatsPopover } from "./YourChatsPopover";

const HEADER_BUTTON =
  "flex size-9 shrink-0 items-center justify-center rounded-control text-tertiary outline-none hover:bg-mist hover:text-primary focus-visible:shadow-focus";

const HeaderButton: React.FC<{ label: string; icon: Parameters<typeof Icon>[0]["icon"]; onClick: () => void }> = ({ label, icon, onClick }) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <button type="button" aria-label={label} onClick={onClick} className={HEADER_BUTTON}>
        <Icon icon={icon} size="md" />
      </button>
    </TooltipTrigger>
    <TooltipContent>{label}</TooltipContent>
  </Tooltip>
);

/**
 * noddo beside the page: one chat at a time, about what is on screen. The chat goes on as the person moves between
 * pages — a thin line marks each move — and the chip follows the page.
 */
export const AiPanel: React.FC<{ className?: string }> = ({ className }) => {
  const t = useTranslations("assistant");
  const router = useRouter();
  const assistant = useAssistant();
  const { activeChatId, setActiveChatId, context, dismissContext, origin, store, takePending, pending, open } = assistant;
  const field = useAiFieldState();
  const label = useContextLabel();
  const { setText, setFiles } = field;
  const giveBack = React.useCallback(
    (text: string, files: AttachedFile[]) => {
      setText(text);
      setFiles(files);
    },
    [setText, setFiles],
  );
  const { chat, send, stop, retry, busy, working, limit } = useChatSession(activeChatId, origin, setActiveChatId, giveBack);

  // "Draft with AI" hands over a first question; one handed to the Chat screen is left for it.
  React.useEffect(() => {
    if (!open || pending?.for !== "panel" || assistant.onChatScreen) return;
    const taken = takePending();
    if (taken) send(taken.text, taken.files ?? [], taken.context ?? context);
  }, [open, pending, takePending, send, context, assistant.onChatScreen]);

  // A move to another tab with a chat open leaves a line in it.
  const lastOrigin = React.useRef(origin);
  React.useEffect(() => {
    if (lastOrigin.current === origin) return;
    lastOrigin.current = origin;
    if (chat && chat.messages.length > 0 && chat.messages[chat.messages.length - 1].role !== "move") {
      store?.append(chat.id, { role: "move", page: origin });
    }
  }, [origin, chat, store]);

  const chip = context ? { label: label(context) ?? "", onDismiss: dismissContext } : null;
  const say = (text: string) => send(text, [], context);
  const hasMessages = Boolean(chat && chat.messages.length > 0);

  return (
    <aside aria-label={t("panel.label")} className={cn("flex h-full min-h-0 w-full flex-col border-l border-divider bg-card", className)}>
      <header className="flex h-14 shrink-0 items-center gap-1 pr-3 pl-5">
        <Icon icon={AiMagicIcon} size="md" className="mr-1 text-accent" />
        <ChatTitle
          title={chat?.title || t("panel.newChat")}
          canRename={hasMessages}
          onRename={(title) => chat && store?.rename(chat.id, title)}
        />
        <YourChatsPopover activeId={activeChatId} onPick={setActiveChatId} buttonClass={HEADER_BUTTON} />
        <HeaderButton
          label={t("panel.newChat")}
          icon={BubbleChatAddIcon}
          onClick={() => {
            setActiveChatId(null);
            field.clear();
          }}
        />
        <HeaderButton
          label={t("panel.openInChat")}
          icon={ArrowUpRight01Icon}
          onClick={() => router.push(chat && hasMessages ? `/chat?c=${encodeURIComponent(chat.id)}` : "/chat")}
        />
      </header>

      {chat && hasMessages ? (
        <ChatThread chat={chat} working={working} busy={busy} onRetry={(id) => retry(id, context)} onSay={say} />
      ) : (
        <NewChatIntro context={context} origin={origin} onPickChat={setActiveChatId} onIdea={say} />
      )}

      <div className="shrink-0 px-4 pb-4">
        {limit && <LimitNote limit={limit} className="mb-2" />}
        <AiField
          state={field}
          takesFiles
          onSend={(text, files) => send(text, files, context)}
          busy={busy}
          onStop={stop}
          chip={chip}
          autoFocus={open}
        />
      </div>
    </aside>
  );
};
