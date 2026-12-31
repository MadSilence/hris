import * as React from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ShareConfirm, ShareDialog, ShareGranteeField, ShareGranteeList, ShareLinkRow } from "@/components/ui/ShareDialog";
import type { ShareCandidate, ShareGrantee } from "@/components/ui/ShareDialog";
import { Link01Icon } from "@hugeicons/core-free-icons";

// The menu's content inline: what is under test is which item does what, not Radix's pointer handling.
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
}));

const withQueries = (ui: React.ReactElement) =>
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{ui}</QueryClientProvider>);

const candidates: ShareCandidate[] = [
  { kind: "PERSON", id: "u1", name: "John Smith", subtitle: "Head of Sales" },
  { kind: "TEAM", id: "t1", name: "People team", subtitle: "6 people" },
  { kind: "DEPARTMENT", id: "d1", name: "Engineering" },
  { kind: "ROLE", id: "r1", name: "Managers" },
];

const rows: ShareGrantee[] = [
  { key: "owner", kind: "PERSON", name: "Kate Taylor", role: "OWNER", you: true },
  { key: "s1", kind: "TEAM", name: "People team", subtitle: "6 people", role: "VIEW" },
  { key: "s2", kind: "PERSON", name: "John Smith", subtitle: "Head of Sales", role: "EDIT" },
];

describe("ShareGranteeField", () => {
  it.each(candidates.map((c) => [c.kind, c] as const))("adds a %s from the search, as it was found", async (_kind, candidate) => {
    const onPick = jest.fn();
    withQueries(
      <ShareGranteeField searchKey="test" search={async () => candidates} taken={() => false} onPick={onPick} />,
    );
    const field = screen.getByRole("combobox", { name: "Add people, teams or roles" });
    fireEvent.focus(field);
    fireEvent.change(field, { target: { value: "an" } });
    const option = await screen.findByRole("option", { name: new RegExp(candidate.name) });
    fireEvent.mouseDown(option);
    expect(onPick).toHaveBeenCalledWith(candidate);
    expect(field).toHaveValue("");
  });

  it("names the kind when a hit has no line of its own", async () => {
    withQueries(<ShareGranteeField searchKey="kinds" search={async () => candidates} taken={() => false} onPick={jest.fn()} />);
    const field = screen.getByRole("combobox");
    fireEvent.focus(field);
    fireEvent.change(field, { target: { value: "en" } });
    const department = await screen.findByRole("option", { name: /Engineering/ });
    expect(within(department).getByText("Department")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: /Managers/ })).toHaveTextContent("Role");
  });

  it("does not offer who is already in the list, and says when nobody is found", async () => {
    withQueries(
      <ShareGranteeField searchKey="taken" search={async () => candidates.slice(0, 1)} taken={(c) => c.id === "u1"} onPick={jest.fn()} />,
    );
    const field = screen.getByRole("combobox");
    fireEvent.focus(field);
    fireEvent.change(field, { target: { value: "jo" } });
    expect(await screen.findByText("No one by that name")).toBeInTheDocument();
  });

  it("says the search failed, not that nobody has that name", async () => {
    const search = jest.fn<Promise<ShareCandidate[]>, [string]>().mockRejectedValueOnce(new Error("down")).mockResolvedValue(candidates);
    withQueries(<ShareGranteeField searchKey="failed" search={search} taken={() => false} onPick={jest.fn()} />);
    const field = screen.getByRole("combobox");
    fireEvent.focus(field);
    fireEvent.change(field, { target: { value: "jo" } });
    const again = await screen.findByRole("button", { name: "Try again" });
    expect(screen.queryByText("No one by that name")).not.toBeInTheDocument();
    // The press keeps the field focused, so the list is still open for the click.
    expect(fireEvent.mouseDown(again)).toBe(false);
    fireEvent.click(again);
    expect(await screen.findByRole("option", { name: /John Smith/ })).toBeInTheDocument();
  });

  it("does not search on one letter", () => {
    const search = jest.fn(async () => candidates);
    withQueries(<ShareGranteeField searchKey="short" search={search} taken={() => false} onPick={jest.fn()} />);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "j" } });
    expect(search).not.toHaveBeenCalled();
  });
});

describe("ShareGranteeList", () => {
  it("shows the owner as plain text and every other role as a menu", () => {
    render(<ShareGranteeList grantees={rows} onRoleChange={jest.fn()} onRemove={jest.fn()} />);
    expect(screen.getByText("You")).toBeInTheDocument();
    expect(screen.getByText("Owner")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Access for Kate Taylor" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Access for People team" })).toHaveTextContent("Can view");
    expect(screen.getByRole("button", { name: "Access for John Smith" })).toHaveTextContent("Can edit");
  });

  it("changes a role, and does nothing when the picked one is picked again", () => {
    const onRoleChange = jest.fn();
    render(<ShareGranteeList grantees={rows.slice(0, 2)} onRoleChange={onRoleChange} onRemove={jest.fn()} />);
    const menu = screen.getByRole("menu");
    fireEvent.click(within(menu).getByRole("menuitem", { name: "Can view" }));
    expect(onRoleChange).not.toHaveBeenCalled();
    fireEvent.click(within(menu).getByRole("menuitem", { name: "Can edit" }));
    expect(onRoleChange).toHaveBeenCalledWith(rows[1], "EDIT");
  });

  it("removes from the role menu without asking", () => {
    const onRemove = jest.fn();
    render(<ShareGranteeList grantees={rows.slice(0, 2)} onRoleChange={jest.fn()} onRemove={onRemove} />);
    fireEvent.click(screen.getByRole("menuitem", { name: "Remove" }));
    expect(onRemove).toHaveBeenCalledWith(rows[1]);
  });

  it("draws nothing while loading quickly, and skeleton rows only when it is slow", () => {
    jest.useFakeTimers();
    const { container } = render(<ShareGranteeList grantees={rows} loading onRoleChange={jest.fn()} onRemove={jest.fn()} />);
    expect(container).toBeEmptyDOMElement();
    React.act(() => {
      jest.advanceTimersByTime(2000);
    });
    expect(container).not.toBeEmptyDOMElement();
    expect(screen.queryByText("Kate Taylor")).not.toBeInTheDocument();
    jest.useRealTimers();
  });
});

describe("ShareDialog", () => {
  it("is the title, the people, the link and the access line — no footer", () => {
    render(
      <ShareDialog
        open
        onOpenChange={jest.fn()}
        title="Share “Headcount”"
        people={<p>people here</p>}
        link={<ShareLinkRow icon={Link01Icon} title="Public link" hint="For someone outside" />}
      />,
    );
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("heading", { name: "Share “Headcount”" })).toBeInTheDocument();
    expect(within(dialog).getByText("people here")).toBeInTheDocument();
    expect(within(dialog).getByText("Public link")).toBeInTheDocument();
    expect(within(dialog).getByText("Everyone sees it with their own access.")).toBeInTheDocument();
    expect(within(dialog).queryByRole("button", { name: "Save" })).not.toBeInTheDocument();
  });

  it("lets a question take its place, and Cancel give it back", async () => {
    const Harness = () => {
      const [asking, setAsking] = React.useState(true);
      return (
        <ShareDialog
          open
          onOpenChange={jest.fn()}
          title="Share “List”"
          link={<p>link row</p>}
          confirm={
            asking ? (
              <ShareConfirm title="Create a link with names?" confirmLabel="Create link with names" onCancel={() => setAsking(false)} onConfirm={jest.fn()}>
                <p>Anyone with the link will see the names.</p>
              </ShareConfirm>
            ) : undefined
          }
        />
      );
    };
    render(<Harness />);
    expect(screen.getByRole("heading", { name: "Create a link with names?" })).toBeInTheDocument();
    expect(screen.queryByText("link row")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.getByText("link row")).toBeInTheDocument());
  });
});
