import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { partialMock } from "@/test/types";
import type { Handbook, RemovedItem, RemovedItems } from "@/models/hub";
import { HandbookContainer } from "./HandbookContainer";

let canEdit = true;
let book: Handbook;
let removed: RemovedItems = { archived: [], trash: [] };
const create = jest.fn();

jest.mock("../hooks", () => ({
  useRemovedItems: (enabled: boolean) => ({ data: enabled ? removed : undefined }),
  useSectionDeleteImpact: () => ({ data: { pages: 1, agreedPages: 0, firstAgreedPage: null, othersPages: 0 }, isLoading: false, isError: false }),
  useHandbook: () => ({ data: book, isLoading: false, isError: false, refetch: jest.fn() }),
  useInvalidateHub: () => jest.fn(),
}));
const update = jest.fn();
jest.mock("../actions", () => ({
  createHubSectionAction: jest.fn(),
  updateHubSectionAction: (input: unknown) => update(input),
}));
jest.mock("./useNewPage", () => ({ useNewPage: () => ({ busy: false, create }) }));
jest.mock("@/components/auth", () => ({
  useCanAccess: (resource: string) =>
    resource === "HUB.HANDBOOK" ? canEdit : false,
}));
jest.mock("../shared", () => ({
  ...jest.requireActual("../shared"),
  useCompanyName: () => "Acme",
  HubSearchBox: () => null,
}));

const section = (id: string, name: string, pages: Handbook["sections"][number]["pages"]) => ({
  id,
  name,
  icon: null,
  color: "ocean",
  pageCount: pages.length,
  toAgree: 0,
  pages,
  canChange: canEdit,
  audience: canEdit ? { mode: "EVERYONE" as const, filters: [], userIds: [], roleIds: [] } : null,
  version: canEdit ? `v-${id}` : null,
});

describe("HandbookContainer", () => {
  beforeEach(() => {
    canEdit = true;
    create.mockClear();
    removed = { archived: [], trash: [] };
    book = {
      pageCount: 2,
      sectionCount: 2,
      sections: [
        section("s1", "Benefits", [
          { id: "p1", title: "Health insurance", icon: null, waiting: false, draft: true, canChange: true },
        ]),
        section("s2", "Travel", []),
      ],
    };
  });

  it("shows who manages the hub the drafts, the empty sections and a New page in each card", () => {
    render(<HandbookContainer />);
    expect(screen.getByText("Draft")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Health insurance/ })).toHaveAttribute(
      "href",
      "/hub/manage/pages/p1/edit",
    );
    expect(screen.getByText("No pages yet")).toBeInTheDocument();

    const newPages = screen.getAllByRole("button", { name: "New page" });
    fireEvent.click(newPages[newPages.length - 1]);
    expect(create).toHaveBeenCalledWith("s2");
  });

  it("opens a section's name field from New section, and Esc drops it", () => {
    render(<HandbookContainer />);
    fireEvent.click(screen.getAllByRole("button", { name: "New section" })[0]);
    const field = screen.getByRole("textbox", { name: "Section name" });
    // The handbook as it will look: the new card ends with New page, the dashed New section stays beside it.
    const card = field.closest("section") as HTMLElement;
    expect(within(card).getByRole("button", { name: "New page" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "New section" })).toHaveLength(2);
    fireEvent.keyDown(field, { key: "Escape" });
    expect(screen.queryByRole("textbox", { name: "Section name" })).not.toBeInTheDocument();
  });

  it("opens somebody else's draft to be read", () => {
    book.sections[0].pages[0].canChange = false;
    render(<HandbookContainer />);
    expect(screen.getByRole("link", { name: /Health insurance/ })).toHaveAttribute("href", "/hub/handbook/p1?preview=1");
  });

  it("gives a reader no making controls", () => {
    canEdit = false;
    book = { pageCount: 0, sectionCount: 0, sections: [] };
    render(<HandbookContainer />);
    expect(screen.queryByRole("button", { name: "New section" })).not.toBeInTheDocument();
    expect(screen.getByText("No handbook pages yet")).toBeInTheDocument();
  });

  it("starts the new page flow from an empty handbook, which asks for the section first", () => {
    book = { pageCount: 0, sectionCount: 0, sections: [] };
    render(<HandbookContainer />);
    expect(screen.getByText("Your handbook is empty")).toBeInTheDocument();
    expect(screen.getByText("How things work at Acme")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Add a page" }));
    expect(create).toHaveBeenCalledWith();
    // The header's New section opens the section's card in place, its name field focused and empty.
    fireEvent.click(screen.getByRole("button", { name: "New section" }));
    const field = screen.getByRole("textbox", { name: "Section name" });
    expect(field).toHaveFocus();
    expect(field).toHaveValue("");
  });

  it("deletes a section from its card's menu", async () => {
    render(<HandbookContainer />);
    await userEvent.click(screen.getByRole("button", { name: "Actions for Travel" }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Delete section" }));
    expect(screen.getByRole("dialog", { name: "Delete Travel?" })).toBeInTheDocument();
  });

  it("offers on the card what Manage hub offers, and renames in place", async () => {
    update.mockResolvedValue({ status: "SUCCESS" });
    render(<HandbookContainer />);
    await userEvent.click(screen.getByRole("button", { name: "Actions for Travel" }));
    expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual([
      "Rename", "Change icon and colour", "Who sees this section", "Delete section",
    ]);
    await userEvent.click(screen.getByRole("menuitem", { name: "Rename" }));
    const field = screen.getByRole("textbox", { name: "Section name" });
    await waitFor(() => expect(field).toHaveFocus());
    await userEvent.clear(field);
    await userEvent.type(field, "Trips{Enter}");
    expect(update).toHaveBeenCalledWith({ id: "s2", write: { name: "Trips", version: "v-s2" } });
    expect(update).toHaveBeenCalledTimes(1);
  });

  it("links to the archive and the trash only when something is in them", () => {
    const { unmount } = render(<HandbookContainer />);
    expect(screen.queryByRole("button", { name: /Archived|Trash/ })).not.toBeInTheDocument();
    unmount();

    removed = { archived: [], trash: [partialMock<RemovedItem>({ id: "p9" }), partialMock<RemovedItem>({ id: "p8" })] };
    book = { pageCount: 0, sectionCount: 0, sections: [] };
    render(<HandbookContainer />);
    // An emptied handbook still leads to what was deleted from it.
    expect(screen.getByRole("button", { name: "Trash 2" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Archived/ })).not.toBeInTheDocument();
  });
});
