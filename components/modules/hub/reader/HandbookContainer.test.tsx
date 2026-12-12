import { fireEvent, render, screen, within } from "@testing-library/react";
import type { Handbook } from "@/models/hub";
import { HandbookContainer } from "./HandbookContainer";

let canEdit = true;
let book: Handbook;
const create = jest.fn();

jest.mock("../hooks", () => ({
  useHandbook: () => ({ data: book, isLoading: false, isError: false, refetch: jest.fn() }),
  useInvalidateHub: () => jest.fn(),
  unwrapHub: <T,>(r: { data: T }) => r.data,
}));
jest.mock("../actions", () => ({ createHubSectionAction: jest.fn() }));
jest.mock("./HubHomeContainer", () => ({ useNewPage: () => ({ busy: false, create, dialog: null }) }));
jest.mock("@/components/auth", () => ({ useCanAccess: () => canEdit }));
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
});

describe("HandbookContainer", () => {
  beforeEach(() => {
    canEdit = true;
    create.mockClear();
    book = {
      pageCount: 2,
      sectionCount: 2,
      sections: [
        section("s1", "Benefits", [{ id: "p1", title: "Health insurance", icon: null, waiting: false, draft: true }]),
        section("s2", "Travel", []),
      ],
    };
  });

  it("shows who manages the hub the drafts, the empty sections and a New page in each card", () => {
    render(<HandbookContainer />);
    expect(screen.getByText("Draft")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Health insurance/ })).toHaveAttribute("href", "/hub/manage/pages/p1/edit");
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

  it("gives a reader no making controls", () => {
    canEdit = false;
    book = { pageCount: 0, sectionCount: 0, sections: [] };
    render(<HandbookContainer />);
    expect(screen.queryByRole("button", { name: "New section" })).not.toBeInTheDocument();
    expect(screen.getByText("No handbook pages yet")).toBeInTheDocument();
  });

  it("tells who manages an empty handbook to make a section", () => {
    book = { pageCount: 0, sectionCount: 0, sections: [] };
    render(<HandbookContainer />);
    expect(screen.getByText("Your handbook is empty")).toBeInTheDocument();
    expect(screen.getByText("How things work at Acme")).toBeInTheDocument();
    // The header's and the scene's: the scene's starts the first section where the eye already is.
    const newSection = screen.getAllByRole("button", { name: "New section" });
    expect(newSection).toHaveLength(2);
    fireEvent.click(newSection[1]);
    expect(screen.getByRole("textbox", { name: "Section name" })).toHaveFocus();
  });
});
