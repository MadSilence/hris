"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowDown02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";
import type { AnswerBlock, Chat } from "@/models/assistant";
import { useAssistant } from "@/components/providers/AssistantContext";
import { MeBubble, MoveLine, NoddoMessage, WorkingView } from "./MessageViews";
import { usePageName } from "./contextWords";
import type { WorkingStepView } from "./answers";

type ChatThreadProps = {
  chat: Chat;
  /** What noddo is doing for the answer under way, step by step. */
  working: WorkingStepView[];
  busy: boolean;
  onRetry: (messageId: string) => void;
  onSay: (text: string) => void;
  onNavigate?: () => void;
  className?: string;
};

/**
 * A conversation, newest at the bottom. It follows new messages while the reader is at the bottom; scrolled up, it
 * stays put and offers the way back down.
 */
export const ChatThread: React.FC<ChatThreadProps> = ({ chat, working, busy, onRetry, onSay, onNavigate, className }) => {
  const t = useTranslations("assistant.message");
  const { store } = useAssistant();
  const pageName = usePageName();
  const scroller = React.useRef<HTMLDivElement>(null);
  const [atBottom, setAtBottom] = React.useState(true);

  const toBottom = React.useCallback((smooth: boolean) => {
    const el = scroller.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  }, []);

  React.useLayoutEffect(() => {
    if (atBottom) toBottom(false);
    // Following new messages only; scrolling up is the reader's choice.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chat.messages.length, busy, working]);

  React.useLayoutEffect(() => toBottom(false), [chat.id, toBottom]);

  const onScroll = () => {
    const el = scroller.current;
    if (el) setAtBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 24);
  };

  const changeBlock = (messageId: string) => (index: number, block: AnswerBlock) =>
    store?.updateBlock(chat.id, messageId, index, () => block);

  return (
    <div className={cn("relative min-h-0 flex-1", className)}>
      <div ref={scroller} onScroll={onScroll} className="h-full overflow-y-auto">
        <div className="@container/thread flex flex-col gap-5 px-5 pt-4 pb-6">
          {chat.messages.map((message) => {
            if (message.role === "me") return <MeBubble key={message.id} text={message.text} files={message.files} />;
            if (message.role === "move") return <MoveLine key={message.id} page={pageName(message.page)} />;
            return (
              <NoddoMessage
                key={message.id}
                message={message}
                onBlockChange={changeBlock(message.id)}
                onRetry={() => onRetry(message.id)}
                onSay={onSay}
                onNavigate={onNavigate}
              />
            );
          })}
          {busy && <WorkingView steps={working} />}
        </div>
      </div>
      {!atBottom && (
        <button
          type="button"
          aria-label={t("jumpToLatest")}
          onClick={() => toBottom(true)}
          className="absolute bottom-3 left-1/2 flex size-9 -translate-x-1/2 items-center justify-center rounded-pill border border-divider bg-card text-secondary shadow-jump outline-none hover:text-primary focus-visible:shadow-focus"
        >
          <Icon icon={ArrowDown02Icon} size="md" />
        </button>
      )}
    </div>
  );
};
