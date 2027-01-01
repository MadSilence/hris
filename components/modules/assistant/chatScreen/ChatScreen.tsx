"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import {
  AiMagicIcon,
  ArrowRight02Icon,
  Calendar03Icon,
  ChartHistogramIcon,
  Clock01Icon,
  File01Icon,
  FlashIcon,
  MoreHorizontalIcon,
  SidebarLeftIcon,
  Task01Icon,
  UserGroupIcon,
  UserSearch01Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/desact/dropdown-menu";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { useAppFrame } from "@/components/layout/AppFrame";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { useUserSettings } from "@/components/modules/userSettings/hooks";
import { greetingFor, hourInZone } from "@/lib/zonedTime";
import { givenName } from "@/models/user/personName";
import { cn } from "@/lib/cn";
import { showUndoToast } from "@/lib/feedback/undoToast";
import type { AttachedFile, Chat, ChatOrigin } from "@/models/assistant";
import { previewEnabled, type LimitReached } from "../seam/noddoAssistant";
import { useQuery } from "@tanstack/react-query";
import { internalApiClient } from "@/components/clients/apiClient";
import { useDisplayLocale, useShortDates } from "@/lib/date";
import { listInSentence } from "@/lib/listInSentence";
import type { ForYouCard } from "@/api/modules/assistant/forYou";
import { useAssistant } from "@/components/providers/AssistantContext";
import { useChatSession } from "../state/useChatSession";
import { AiField, useAiFieldState, type AiFieldState } from "../field/AiField";
import { LimitNote } from "../chat/answers";
import { ChatThread } from "../chat/ChatThread";
import { usePageName } from "../chat/contextWords";
import { ChatTitle } from "../chat/ChatTitle";
import { ChatsColumn } from "./ChatsColumn";
import { ChatSearchDialog } from "./ChatSearchDialog";

const noSubscribe = () => () => undefined;

export const FOR_YOU_QUERY_KEY = "assistant-for-you";

const FOR_YOU_ICON: Record<ForYouCard["kind"], Parameters<typeof Icon>[0]["icon"]> = {
  approvals: Calendar03Icon,
  overdue: Task01Icon,
  nextDue: Clock01Icon,
};

/**
 * "For you today": at most three things that wait on the person, noticed on the server; the development preview plays
 * its drawn three. Until the answer comes, and when nothing waits, the start shows what noddo can do instead.
 */
const useForYou = () => {
  const preview = previewEnabled();
  const tPreview = useTranslations("assistant.preview.forYou");
  const t = useTranslations("assistant.chatScreen.forYouCards");
  const locale = useDisplayLocale();
  const dates = useShortDates();
  const { data } = useQuery({
    queryKey: [FOR_YOU_QUERY_KEY],
    queryFn: () => internalApiClient.get<{ cards: ForYouCard[] }>("/assistant/for-you"),
    staleTime: 5 * 60 * 1000,
    retry: false,
    enabled: !preview,
  });
  if (preview) {
    return [
      { key: "one", icon: Calendar03Icon, title: tPreview("one.title"), line: tPreview("one.line"), link: tPreview("one.link"), ask: tPreview("one.ask") },
      { key: "two", icon: UserGroupIcon, title: tPreview("two.title"), line: tPreview("two.line"), link: tPreview("two.link"), ask: tPreview("two.ask") },
      { key: "three", icon: File01Icon, title: tPreview("three.title"), line: tPreview("three.line"), link: tPreview("three.link"), ask: tPreview("three.ask") },
    ];
  }
  return (data?.cards ?? []).map((card) => {
    const words = { link: t(`${card.kind}.link`), ask: t(`${card.kind}.ask`) };
    switch (card.kind) {
      case "approvals":
        return {
          key: card.kind,
          icon: FOR_YOU_ICON[card.kind],
          title: t("approvals.title", { count: card.count }),
          line: t("approvals.line", { names: listInSentence(card.names, "conjunction", locale) }),
          ...words,
        };
      case "overdue":
        return { key: card.kind, icon: FOR_YOU_ICON[card.kind], title: t("overdue.title", { count: card.count }), line: t("overdue.line", { first: card.first }), ...words };
      case "nextDue":
        return { key: card.kind, icon: FOR_YOU_ICON[card.kind], title: t("nextDue.title", { date: dates.date(card.date, { weekday: true }) }), line: t("nextDue.line", { title: card.title }), ...words };
    }
  });
};

/** What noddo can do, each with a real example — shown while "For you today" has nothing. */
const START_CARDS = [
  { key: "find", icon: UserSearch01Icon },
  { key: "do", icon: Calendar03Icon },
  { key: "report", icon: ChartHistogramIcon },
  { key: "agent", icon: FlashIcon },
] as const;

/** No chat open: the greeting, the big box, and what noddo noticed today — or, with nothing noticed, what it can do. */
const ChatStart: React.FC<{
  field: AiFieldState;
  onSend: (text: string, files: AttachedFile[]) => void;
  limit: LimitReached | null;
}> = ({ field, onSend, limit }) => {
  const t = useTranslations("assistant.chatScreen");
  const forYou = useForYou();
  const { user } = useCurrentUser();
  const settings = useUserSettings();
  // The hour is the reader's clock: drawn in the browser only, or the server's greeting fails to hydrate.
  const inBrowser = React.useSyncExternalStore(noSubscribe, () => true, () => false);
  const hour = hourInZone(new Date(), settings.data?.timeZone ?? settings.data?.companyTimeZone ?? null);
  const name = givenName(user ?? {}) || undefined;

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-8 pt-[18vh] pb-10">
      <h1 className="flex items-center gap-3 text-page-title-lg font-heading text-primary">
        <Icon icon={AiMagicIcon} size="lg" className="size-8 text-accent" />
        {t("greeting", { part: inBrowser ? greetingFor(hour) : "welcome", hasName: name ? "yes" : "no", name: name ?? "" })}
      </h1>
      {limit && <LimitNote limit={limit} className="mt-7 w-full max-w-[720px]" />}
      <AiField
        state={field}
        takesFiles
        size="big"
        autoFocus
        placeholder={t("startPlaceholder")}
        onSend={onSend}
        className={cn("w-full max-w-[720px]", limit ? "mt-2" : "mt-7")}
      />
      {forYou.length === 0 && (
        <div className="mt-10 grid w-full max-w-[720px] grid-cols-1 gap-3 sm:grid-cols-2">
          {START_CARDS.map((card) => (
            <button
              key={card.key}
              type="button"
              onClick={() => field.fill(t(`cards.${card.key}.example`))}
              className="flex items-center gap-3.5 rounded-card border border-divider bg-card p-4 text-left outline-none hover:border-accent-ring focus-visible:shadow-focus"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-tint bg-accent-subtle">
                <Icon icon={card.icon} size="md" className="text-accent-text" />
              </span>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-body font-semibold text-primary">{t(`cards.${card.key}.title`)}</span>
                <span className="text-label font-normal text-tertiary">{t(`cards.${card.key}.example`)}</span>
              </span>
            </button>
          ))}
        </div>
      )}
      {forYou.length > 0 && (
        <section className="mt-10 w-full max-w-[720px]">
          <h2 className="mb-2.5 text-hint font-medium text-tertiary">{t("forYou")}</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {forYou.map((card) => (
              <article key={card.key} className="flex flex-col gap-1.5 rounded-card border border-divider bg-card p-4">
                <span className="flex size-6 items-center justify-center rounded-pill bg-accent-subtle">
                  <Icon icon={card.icon} size="sm" className="size-3.5 text-accent" />
                </span>
                <h3 className="mt-1.5 text-body font-semibold text-primary">{card.title}</h3>
                <p className="text-label font-normal text-tertiary">{card.line}</p>
                <button
                  type="button"
                  onClick={() => onSend(card.ask, [])}
                  className="mt-auto inline-flex w-fit items-center gap-1 rounded-glyph pt-2 text-label text-accent-text outline-none hover:underline focus-visible:shadow-focus"
                >
                  {card.link}
                  <Icon icon={ArrowRight02Icon} size="sm" className="size-3.5" />
                </button>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

/**
 * The Chat screen: every chat the person has had with noddo, wherever it started, and the place to start one. The
 * whole page is AI, so it has no tab and no panel. The open chat is in the address (`?c=`), so Back and a reload keep it.
 */
export const ChatScreen: React.FC = () => {
  useAppFrame("full");
  const t = useTranslations("assistant.chatScreen");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const pageName = usePageName();
  const { store, takePending, pending } = useAssistant();
  const activeId = params.get("c");
  const [columnHidden, setColumnHidden] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [renaming, setRenaming] = React.useState<string | null>(null);
  const [deleting, setDeleting] = React.useState<Chat | null>(null);
  const [namingFolder, setNamingFolder] = React.useState<string | null>(null);
  const field = useAiFieldState();

  const openChat = React.useCallback(
    (id: string | null) => router.push(id ? `${pathname}?c=${encodeURIComponent(id)}` : pathname),
    [router, pathname],
  );
  // A new chat takes the empty start's place in history, so Back does not return to a blank screen.
  const showCreated = React.useCallback((id: string) => router.replace(`${pathname}?c=${encodeURIComponent(id)}`), [router, pathname]);
  const { setText, setFiles } = field;
  const giveBack = React.useCallback(
    (text: string, files: AttachedFile[]) => {
      setText(text);
      setFiles(files);
    },
    [setText, setFiles],
  );
  const { chat, send, stop, retry, busy, working, limit } = useChatSession(activeId, "chat", showCreated, giveBack);

  // Home's box hands its question over: a new chat, asked at once, marked with the tab it came from.
  React.useEffect(() => {
    if (pending?.for !== "chat") return;
    const taken = takePending();
    if (taken) send(taken.text, taken.files ?? [], taken.context ?? null, taken.context?.origin as ChatOrigin | undefined);
  }, [pending, takePending, send]);

  const actions = {
    onPin: (c: Chat) => store?.setPinned(c.id, !c.pinned),
    onRename: (c: Chat) => {
      openChat(c.id);
      setRenaming(c.id);
    },
    onMove: (c: Chat, folderId: string | null) => store?.moveToFolder(c.id, folderId),
    onNewFolder: (c: Chat) => {
      if (!store) return;
      const folder = store.createFolder(t("newFolder"));
      store.moveToFolder(c.id, folder.id);
      setNamingFolder(folder.id);
    },
    onDelete: (c: Chat) => setDeleting(c),
  };

  const hasMessages = Boolean(chat && chat.messages.length > 0);
  const say = (text: string) => send(text, [], null);

  return (
    <div className={cn("grid h-full min-h-0", columnHidden ? "grid-cols-[minmax(0,1fr)]" : "grid-cols-[300px_minmax(0,1fr)]")}>
      {!columnHidden && (
        <ChatsColumn
          activeId={activeId}
          onOpen={openChat}
          onNewChat={() => openChat(null)}
          onSearch={() => setSearchOpen(true)}
          onHide={() => setColumnHidden(true)}
          actions={actions}
          onRenameFolder={(folderId, name) => store?.renameFolder(folderId, name)}
          namingFolderId={namingFolder}
          onFolderNamed={() => setNamingFolder(null)}
          onDeleteFolder={(folderId) => {
            // No confirm: the chats stay, in Recents, and Undo puts the folder back around them.
            const removed = store?.removeFolder(folderId);
            if (!removed || !store) return;
            showUndoToast({ message: t("folderDeleted"), onUndo: () => store.restoreFolder(removed) });
          }}
        />
      )}

      <section className="relative flex min-h-0 min-w-0 flex-col bg-card">
        {columnHidden && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label={t("showColumn")}
                onClick={() => setColumnHidden(false)}
                className="absolute top-3 left-3 z-10 flex size-8 items-center justify-center rounded-control text-tertiary outline-none hover:bg-mist hover:text-primary focus-visible:shadow-focus"
              >
                <Icon icon={SidebarLeftIcon} size="sm" />
              </button>
            </TooltipTrigger>
            <TooltipContent>{t("showColumn")}</TooltipContent>
          </Tooltip>
        )}

        {chat && hasMessages ? (
          <>
            <header className={cn("flex h-16 shrink-0 items-center gap-2 pr-6", columnHidden ? "pl-14" : "pl-6")}>
              <div className="flex min-w-0 items-center gap-2">
                <RenamableTitle chat={chat} editing={renaming === chat.id} onDone={() => setRenaming(null)} />
                <span className="shrink-0 rounded-tag border border-divider px-2 text-hint leading-5 text-secondary">{pageName(chat.origin)}</span>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label={t("more")}
                  className="ml-auto flex size-8 items-center justify-center rounded-control text-tertiary outline-none hover:bg-mist hover:text-primary focus-visible:shadow-focus"
                >
                  <Icon icon={MoreHorizontalIcon} size="md" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onSelect={() => actions.onPin(chat)}>{chat.pinned ? t("unpin") : t("pin")}</DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => setRenaming(chat.id)}>{t("rename")}</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" onSelect={() => setDeleting(chat)}>
                    {t("delete")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </header>
            <div className="flex min-h-0 flex-1 flex-col">
              <ChatThread
                chat={chat}
                working={working}
                busy={busy}
                onRetry={(id) => retry(id, null)}
                onSay={say}
                className="[&>div>div]:mx-auto [&>div>div]:max-w-[808px]"
              />
            </div>
            <div className="shrink-0 px-6 pb-6">
              {limit && <LimitNote limit={limit} className="mx-auto mb-2 w-full max-w-[760px]" />}
              <AiField
                state={field}
                takesFiles
                busy={busy}
                onStop={stop}
                onSend={(text, files) => send(text, files, null)}
                className="mx-auto w-full max-w-[760px]"
              />
            </div>
          </>
        ) : (
          <ChatStart field={field} limit={limit} onSend={(text, files) => send(text, files, null)} />
        )}
      </section>

      <ChatSearchDialog open={searchOpen} onOpenChange={setSearchOpen} onPick={openChat} />

      <ConfirmActionModal
        isOpen={deleting !== null}
        destructive
        title={t("deleteTitle")}
        description={t("deleteLine", { title: deleting?.title ?? "" })}
        confirmLabel={tCommon("actions.delete")}
        onCancelAction={() => setDeleting(null)}
        onConfirmAction={() => {
          if (!deleting || !store) return;
          store.remove(deleting.id);
          if (deleting.id === activeId) openChat(null);
          setDeleting(null);
          toast(t("deleted"));
        }}
      />
    </div>
  );
};

/** The header's name: renamed in place, from a click on it or from Rename in a menu. */
const RenamableTitle: React.FC<{ chat: Chat; editing: boolean; onDone: () => void }> = ({ chat, editing, onDone }) => {
  const { store } = useAssistant();
  // A key change remounts the title in its editing state when a menu asks for it.
  return (
    <ChatTitle
      key={editing ? "editing" : "reading"}
      title={chat.title}
      canRename
      startEditing={editing}
      onRename={(title) => {
        store?.rename(chat.id, title);
        onDone();
      }}
      className="flex-none enabled:hover:text-secondary"
    />
  );
};
