import { render, screen } from "@testing-library/react";
import RolesTableRowActions from "./RolesTableRowActions";

let granted: string[] = [];
jest.mock("@/components/auth/useAccess", () => ({
  useCanAccess: (_resource: string, action: string) => granted.includes(action),
}));
jest.mock("@/components/desact/dropdown-menu", () => ({
  DropdownMenu: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DropdownMenuTrigger: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  DropdownMenuContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DropdownMenuItem: ({ children }: { children: React.ReactNode }) => <button type="button">{children}</button>,
  DropdownMenuSeparator: () => <hr/>,
}));

const noop = () => undefined;
const menu = (props: { locked?: boolean; archived?: boolean } = {}) => render(
  <RolesTableRowActions onRename={noop} onDuplicate={noop} onDelete={noop} onArchive={noop} onRestore={noop} {...props}/>,
);
const items = () => screen.queryAllByRole("button").map((button) => button.textContent).filter(Boolean);

describe("RolesTableRowActions", () => {
  it("offers an editor renaming and copying, and leaves archive and delete to MANAGE", () => {
    granted = ["EDIT"];
    menu();
    expect(items()).toEqual(expect.arrayContaining(["Rename", "Duplicate"]));
    expect(items()).not.toEqual(expect.arrayContaining(["Archive"]));
    expect(items()).not.toEqual(expect.arrayContaining(["Delete"]));
  });

  it("lets MANAGE restore an archived role, which an editor cannot", () => {
    granted = ["EDIT"];
    const { unmount } = menu({ archived: true });
    expect(screen.queryByText("Unarchive")).toBeNull();
    unmount();
    granted = ["MANAGE"];
    menu({ archived: true });
    expect(screen.getByText("Unarchive")).toBeInTheDocument();
  });

  it("shows no menu at all to a reader who may change nothing", () => {
    granted = ["VIEW"];
    const { container } = menu();
    expect(container).toBeEmptyDOMElement();
  });

  it("offers only Duplicate on a mandatory role", () => {
    granted = ["EDIT", "MANAGE"];
    menu({ locked: true });
    expect(items()).toEqual(expect.arrayContaining(["Duplicate"]));
    expect(screen.queryByText("Rename")).toBeNull();
    expect(screen.queryByText("Delete")).toBeNull();
  });
});
