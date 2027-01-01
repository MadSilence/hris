import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import type { Chat, ChatFolder } from "@/models/assistant";
import { ChatsColumn } from "./ChatsColumn";

const folders: ChatFolder[] = [{ id: "f1", name: "New folder 1" }];
const chats: Chat[] = [
  {
    id: "c1",
    title: "Who is out",
    origin: "home",
    createdAt: "2026-12-10T10:00:00Z",
    updatedAt: "2026-12-10T10:00:00Z",
    pinned: false,
    folderId: "f1",
    messages: [{ id: "m1", role: "user", text: "Who is out?", at: "2026-12-10T10:00:00Z" }],
  } as unknown as Chat,
];

jest.mock("../state/AssistantProvider", () => ({ useChatState: () => ({ chats, folders }) }));

// The menus render inline: what matters is what they offer and what it does.
jest.mock("@/components/desact/dropdown-menu", () => ({
  DropdownMenu: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DropdownMenuTrigger: ({ children, ...props }: { children: React.ReactNode }) => (
    <button type="button" {...props}>
      {children}
    </button>
  ),
  DropdownMenuContent: ({ children }: { children: React.ReactNode }) => <div role="menu">{children}</div>,
  DropdownMenuItem: ({ children, onSelect }: { children: React.ReactNode; onSelect?: () => void }) => (
    <button type="button" role="menuitem" onClick={onSelect}>
      {children}
    </button>
  ),
  DropdownMenuSeparator: () => <hr />,
  DropdownMenuSub: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DropdownMenuSubTrigger: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DropdownMenuSubContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

const actions = { onPin: jest.fn(), onRename: jest.fn(), onMove: jest.fn(), onNewFolder: jest.fn(), onDelete: jest.fn() };

const renderColumn = (namingFolderId: string | null = null) => {
  const onRenameFolder = jest.fn();
  const onDeleteFolder = jest.fn();
  const onFolderNamed = jest.fn();
  render(
    <ChatsColumn
      activeId={null}
      onOpen={jest.fn()}
      onNewChat={jest.fn()}
      onSearch={jest.fn()}
      onHide={jest.fn()}
      actions={actions}
      onRenameFolder={onRenameFolder}
      onDeleteFolder={onDeleteFolder}
      namingFolderId={namingFolderId}
      onFolderNamed={onFolderNamed}
    />,
  );
  return { onRenameFolder, onDeleteFolder, onFolderNamed };
};

const renameFolder = () => {
  const menu = screen.getByRole("button", { name: "More for New folder 1" }).parentElement as HTMLElement;
  const item = Array.from(menu.querySelectorAll('[role="menuitem"]')).find((el) => el.textContent === "Rename") as HTMLElement;
  fireEvent.click(item);
  return screen.getByRole("textbox", { name: "Rename the folder" });
};

describe("a folder in the Chats column", () => {
  it("renames in place from its menu: Enter keeps the new name", () => {
    const { onRenameFolder } = renderColumn();

    const field = renameFolder();
    expect(field).toHaveValue("New folder 1");
    fireEvent.change(field, { target: { value: "Hiring" } });
    fireEvent.keyDown(field, { key: "Enter" });
    fireEvent.blur(field);

    expect(onRenameFolder).toHaveBeenCalledWith("f1", "Hiring");
    expect(screen.queryByRole("textbox", { name: "Rename the folder" })).not.toBeInTheDocument();
  });

  it("puts the old name back on Escape, renaming nothing", () => {
    const { onRenameFolder } = renderColumn();

    const field = renameFolder();
    fireEvent.change(field, { target: { value: "Hiring" } });
    fireEvent.keyDown(field, { key: "Escape" });

    expect(onRenameFolder).not.toHaveBeenCalled();
    expect(screen.queryByRole("textbox", { name: "Rename the folder" })).not.toBeInTheDocument();
  });

  it("opens a folder just made with its name in the field, and says when the naming is over", () => {
    const { onRenameFolder, onFolderNamed } = renderColumn("f1");

    const field = screen.getByRole("textbox", { name: "Rename the folder" });
    expect(field).toHaveValue("New folder 1");
    fireEvent.change(field, { target: { value: "Hiring" } });
    fireEvent.blur(field);

    expect(onRenameFolder).toHaveBeenCalledWith("f1", "Hiring");
    expect(onFolderNamed).toHaveBeenCalled();
  });

  it("deletes from its menu without asking", () => {
    const { onDeleteFolder } = renderColumn();
    const menu = screen.getByRole("button", { name: "More for New folder 1" }).parentElement as HTMLElement;
    const item = Array.from(menu.querySelectorAll('[role="menuitem"]')).find((el) => el.textContent === "Delete folder") as HTMLElement;
    fireEvent.click(item);

    expect(onDeleteFolder).toHaveBeenCalledWith("f1");
  });
});
