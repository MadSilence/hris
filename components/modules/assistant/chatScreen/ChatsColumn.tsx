"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import {
  AddIcon,
  ArrowDown01Icon,
  ArrowRight01Icon,
  Delete02Icon,
  Folder01Icon,
  FolderAddIcon,
  FolderTransferIcon,
  MoreHorizontalIcon,
  PencilEdit02Icon,
  PinIcon,
  PinOffIcon,
  Search01Icon,
  SidebarLeftIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/desact/dropdown-menu";
import { cn } from "@/lib/cn";
import type { Chat, ChatFolder, ChatOrigin } from "@/models/assistant";
import { byNewest } from "../store/chatStore";
import { useChatState } from "../state/AssistantProvider";
import { TabIcon } from "../chat/TabIcon";
import { usePageName } from "../chat/contextWords";

const ROW = "flex h-9 w-full items-center gap-2.5 rounded-control px-1.5 text-left outline-none focus-visible:shadow-focus";
/** By tab, a group shows its three newest until "Show all". */
const GROUP_PREVIEW = 3;

type Sort = "newest" | "byTab";

/** A small label over a part of the column, with the fold chevron. */
const PartLabel: React.FC<{ label: string; open: boolean; onToggle: () => void; children?: React.ReactNode }> = ({ label, open, onToggle, children }) => (
  <div className="mt-5 mb-1 flex h-5 items-center px-2">
    <button type="button" aria-expanded={open} onClick={onToggle} className="flex items-center gap-1 rounded-glyph text-hint font-medium text-tertiary outline-none focus-visible:shadow-focus">
      {label}
      <Icon icon={open ? ArrowDown01Icon : ArrowRight01Icon} size="sm" className="size-3 text-disabled" />
    </button>
    {children}
  </div>
);

type RowActions = {
  onPin: (chat: Chat) => void;
  onRename: (chat: Chat) => void;
  onMove: (chat: Chat, folderId: string | null) => void;
  onNewFolder: (chat: Chat) => void;
  onDelete: (chat: Chat) => void;
};

/** A chat in the column: where it came from, its name fading at the end, ⋯ on hover. */
const ChatRow: React.FC<{ chat: Chat; active: boolean; indent?: boolean; onOpen: () => void; actions: RowActions }> = ({
  chat,
  active,
  indent,
  onOpen,
  actions,
}) => {
  const t = useTranslations("assistant.chatScreen");
  const { folders } = useChatState();
  return (
    <div className={cn("group/chat relative", indent && "pl-7")}>
      <button
        type="button"
        onClick={onOpen}
        aria-current={active ? "page" : undefined}
        className={cn(ROW, "pr-9", active ? "bg-accent-muted" : "hover:bg-canvas")}
      >
        <TabIcon origin={chat.origin} active={active} />
        <span
          className={cn(
            "min-w-0 flex-1 overflow-hidden text-body whitespace-nowrap [mask-image:linear-gradient(to_right,black_85%,transparent)]",
            active ? "font-medium text-accent-text" : "text-primary",
          )}
        >
          {chat.title}
        </span>
      </button>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={t("more")}
          className="absolute top-1/2 right-1 flex size-7 -translate-y-1/2 items-center justify-center rounded-control text-tertiary opacity-0 outline-none group-hover/chat:opacity-100 hover:bg-mist hover:text-primary focus-visible:opacity-100 focus-visible:shadow-focus data-[state=open]:opacity-100"
        >
          <Icon icon={MoreHorizontalIcon} size="sm" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem onSelect={() => actions.onPin(chat)}>
            <Icon icon={chat.pinned ? PinOffIcon : PinIcon} size="sm" />
            {chat.pinned ? t("unpin") : t("pin")}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => actions.onRename(chat)}>
            <Icon icon={PencilEdit02Icon} size="sm" />
            {t("rename")}
          </DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <Icon icon={FolderTransferIcon} size="sm" />
              {t("moveToFolder")}
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              {folders.map((folder) => (
                <DropdownMenuItem key={folder.id} onSelect={() => actions.onMove(chat, folder.id)}>
                  <Icon icon={Folder01Icon} size="sm" />
                  <span className="flex-1">{folder.name}</span>
                  {chat.folderId === folder.id && <Icon icon={Tick02Icon} size="sm" className="text-accent" />}
                </DropdownMenuItem>
              ))}
              {chat.folderId && (
                <DropdownMenuItem onSelect={() => actions.onMove(chat, null)}>
                  <Icon icon={FolderTransferIcon} size="sm" />
                  {t("outOfFolder")}
                </DropdownMenuItem>
              )}
              {(folders.length > 0 || chat.folderId) && <DropdownMenuSeparator />}
              <DropdownMenuItem onSelect={() => actions.onNewFolder(chat)}>
                <Icon icon={FolderAddIcon} size="sm" />
                {t("newFolder")}
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={() => actions.onDelete(chat)}>
            <Icon icon={Delete02Icon} size="sm" />
            {t("delete")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

/**
 * A folder in the column: a click folds it; Rename in its ⋯ turns the name into a field, as a chat's title does —
 * Enter or a click away keeps the name, Esc puts the old one back.
 */
const FolderRow: React.FC<{
  folder: ChatFolder;
  count: number;
  open: boolean;
  onToggle: () => void;
  onRename: (name: string) => void;
  onDelete: () => void;
  /** A folder just made opens with its name in the field, selected. */
  naming?: boolean;
  onNamed?: () => void;
}> = ({ folder, count, open, onToggle, onRename, onDelete, naming = false, onNamed }) => {
  const t = useTranslations("assistant.chatScreen");
  const [editing, setEditing] = React.useState(naming);
  React.useEffect(() => {
    if (naming) setEditing(true);
  }, [naming]);
  const stopEditing = () => {
    setEditing(false);
    onNamed?.();
  };
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [draft, setDraft] = React.useState(folder.name);
  const arrow = <Icon icon={open ? ArrowDown01Icon : ArrowRight01Icon} size="sm" className="size-3 text-disabled" />;

  if (editing) {
    return (
      <div className={cn(ROW, "px-2")}>
        {arrow}
        <Icon icon={Folder01Icon} size="sm" className="text-tertiary" />
        <input
          autoFocus
          value={draft}
          aria-label={t("renameFolder")}
          onChange={(event) => setDraft(event.target.value)}
          onFocus={(event) => event.target.select()}
          onBlur={() => {
            onRename(draft);
            stopEditing();
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
            if (event.key === "Escape") {
              event.stopPropagation();
              setDraft(folder.name);
              stopEditing();
            }
          }}
          className="h-7 min-w-0 flex-1 rounded-tag border border-accent bg-card px-2 text-body text-primary shadow-focus outline-none selection:bg-accent-muted"
        />
      </div>
    );
  }
  return (
    <div className="group/folder relative">
      <button type="button" aria-expanded={open} onClick={onToggle} className={cn(ROW, "px-2 pr-9 hover:bg-canvas")}>
        {arrow}
        <Icon icon={Folder01Icon} size="sm" className="text-tertiary" />
        <span className="min-w-0 flex-1 truncate text-body text-primary">{folder.name}</span>
        {/* ⋯ takes the count's place. */}
        <span className={cn("text-hint leading-5 text-tertiary tabular-nums group-hover/folder:invisible", menuOpen && "invisible")}>
          {count}
        </span>
      </button>
      <DropdownMenu onOpenChange={setMenuOpen}>
        <DropdownMenuTrigger
          aria-label={t("folderMore", { name: folder.name })}
          className="absolute top-1/2 right-1 flex size-7 -translate-y-1/2 items-center justify-center rounded-control text-tertiary opacity-0 outline-none group-hover/folder:opacity-100 hover:bg-mist hover:text-primary focus-visible:opacity-100 focus-visible:shadow-focus data-[state=open]:opacity-100"
        >
          <Icon icon={MoreHorizontalIcon} size="sm" />
        </DropdownMenuTrigger>
        {/* The field takes the focus; the menu handing it back to ⋯ would close the field at once. */}
        <DropdownMenuContent align="start" onCloseAutoFocus={(event) => event.preventDefault()}>
          <DropdownMenuItem
            onSelect={() => {
              setDraft(folder.name);
              setEditing(true);
            }}
          >
            <Icon icon={PencilEdit02Icon} size="sm" />
            {t("rename")}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={onDelete}>
            <Icon icon={Delete02Icon} size="sm" />
            {t("deleteFolder")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

/**
 * The Chats column: New chat, Search chats, then Pinned, Folders and Recents — newest first or grouped by the tab each
 * chat was started on. Every part folds.
 */
export const ChatsColumn: React.FC<{
  activeId: string | null;
  onOpen: (id: string) => void;
  onNewChat: () => void;
  onSearch: () => void;
  onHide: () => void;
  actions: RowActions;
  onRenameFolder: (folderId: string, name: string) => void;
  onDeleteFolder: (folderId: string) => void;
  namingFolderId?: string | null;
  onFolderNamed?: () => void;
}> = ({ activeId, onOpen, onNewChat, onSearch, onHide, actions, onRenameFolder, onDeleteFolder, namingFolderId = null, onFolderNamed }) => {
  const t = useTranslations("assistant.chatScreen");
  const pageName = usePageName();
  const { chats, folders } = useChatState();
  const [sort, setSort] = React.useState<Sort>("newest");
  const [folded, setFolded] = React.useState<Record<string, boolean>>({});
  const [expanded, setExpanded] = React.useState<Record<string, boolean>>({});
  const toggle = (key: string) => setFolded((current) => ({ ...current, [key]: !current[key] }));
  const isOpen = (key: string) => !folded[key];
  // A folder being named is in sight, whatever was folded.
  React.useEffect(() => {
    if (namingFolderId) setFolded((current) => ({ ...current, folders: false }));
  }, [namingFolderId]);

  const spoken = chats.filter((c) => c.messages.length > 0).sort(byNewest);
  const pinned = spoken.filter((c) => c.pinned);
  const recents = spoken.filter((c) => !c.pinned && !c.folderId);
  const row = (chat: Chat, indent = false) => (
    <ChatRow key={chat.id} chat={chat} active={chat.id === activeId} indent={indent} onOpen={() => onOpen(chat.id)} actions={actions} />
  );

  const groups = React.useMemo(() => {
    const byOrigin = new Map<ChatOrigin, Chat[]>();
    for (const chat of recents) byOrigin.set(chat.origin, [...(byOrigin.get(chat.origin) ?? []), chat]);
    return Array.from(byOrigin.entries());
  }, [recents]);

  return (
    <nav aria-label={t("chats")} className="flex h-full min-h-0 flex-col border-r border-divider bg-card px-2.5 pt-5 pb-3">
      <div className="flex items-center gap-1">
        <button type="button" onClick={onNewChat} className={cn(ROW, "px-2 text-body font-medium text-primary hover:bg-canvas")}>
          <Icon icon={AddIcon} size="md" className="text-accent" />
          {t("newChat")}
        </button>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label={t("hideColumn")}
              onClick={onHide}
              className="flex size-8 shrink-0 items-center justify-center rounded-control text-tertiary outline-none hover:bg-mist hover:text-primary focus-visible:shadow-focus"
            >
              <Icon icon={SidebarLeftIcon} size="sm" />
            </button>
          </TooltipTrigger>
          <TooltipContent>{t("hideColumn")}</TooltipContent>
        </Tooltip>
      </div>
      <button type="button" onClick={onSearch} className={cn(ROW, "mt-0.5 px-2 text-body text-secondary hover:bg-canvas")}>
        <Icon icon={Search01Icon} size="md" className="text-tertiary" />
        {t("searchChats")}
      </button>

      <div className="-mx-2.5 min-h-0 flex-1 overflow-y-auto px-2.5">
        {spoken.length === 0 && <p className="mt-5 px-2 text-label font-normal text-tertiary">{t("noChatsYet")}</p>}
        {pinned.length > 0 && (
          <section>
            <PartLabel label={t("pinned")} open={isOpen("pinned")} onToggle={() => toggle("pinned")} />
            {isOpen("pinned") && pinned.map((chat) => row(chat))}
          </section>
        )}

        {folders.length > 0 && (
          <section>
            <PartLabel label={t("folders")} open={isOpen("folders")} onToggle={() => toggle("folders")} />
            {isOpen("folders") &&
              folders.map((folder) => {
                const inside = spoken.filter((c) => c.folderId === folder.id && !c.pinned);
                const key = `folder:${folder.id}`;
                return (
                  <div key={folder.id}>
                    <FolderRow
                      folder={folder}
                      count={inside.length}
                      open={isOpen(key)}
                      onToggle={() => toggle(key)}
                      onRename={(name) => onRenameFolder(folder.id, name)}
                      onDelete={() => onDeleteFolder(folder.id)}
                      naming={folder.id === namingFolderId}
                      onNamed={onFolderNamed}
                    />
                    {isOpen(key) && inside.map((chat) => row(chat, true))}
                  </div>
                );
              })}
          </section>
        )}

        {recents.length > 0 && (
          <section>
            <PartLabel label={t("recents")} open={isOpen("recents")} onToggle={() => toggle("recents")}>
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label={t("sortLabel")}
                  className="ml-auto flex items-center gap-1 rounded-tag px-1.5 py-0.5 text-hint text-tertiary outline-none hover:bg-mist focus-visible:shadow-focus"
                >
                  {sort === "newest" ? t("newest") : t("byTab")}
                  <Icon icon={ArrowDown01Icon} size="sm" className="size-3 text-disabled" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onSelect={() => setSort("newest")}>
                    <span className="flex-1">{t("newestFirst")}</span>
                    {sort === "newest" && <Icon icon={Tick02Icon} size="sm" className="text-accent" />}
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => setSort("byTab")}>
                    <span className="flex-1">{t("byTab")}</span>
                    {sort === "byTab" && <Icon icon={Tick02Icon} size="sm" className="text-accent" />}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </PartLabel>
            {isOpen("recents") &&
              (sort === "newest"
                ? recents.map((chat) => row(chat))
                : groups.map(([origin, list]) => {
                    const key = `tab:${origin}`;
                    const all = expanded[origin];
                    return (
                      <div key={origin} className="mb-1">
                        <button type="button" aria-expanded={isOpen(key)} onClick={() => toggle(key)} className={cn(ROW, "h-8 px-1.5 hover:bg-canvas")}>
                          <TabIcon origin={origin} />
                          <span className="flex-1 text-label text-secondary">{pageName(origin)}</span>
                          <span className="text-hint text-tertiary tabular-nums">{list.length}</span>
                          <Icon icon={isOpen(key) ? ArrowDown01Icon : ArrowRight01Icon} size="sm" className="size-3 text-disabled" />
                        </button>
                        {isOpen(key) && (all ? list : list.slice(0, GROUP_PREVIEW)).map((chat) => row(chat, true))}
                        {isOpen(key) && list.length > GROUP_PREVIEW && (
                          <button
                            type="button"
                            onClick={() => setExpanded((current) => ({ ...current, [origin]: !all }))}
                            className="ml-7 h-8 rounded-control px-1.5 text-label text-accent-text outline-none hover:bg-canvas focus-visible:shadow-focus"
                          >
                            {all ? t("showLess") : t("showAll", { count: list.length })}
                          </button>
                        )}
                      </div>
                    );
                  }))}
          </section>
        )}
      </div>
    </nav>
  );
};
