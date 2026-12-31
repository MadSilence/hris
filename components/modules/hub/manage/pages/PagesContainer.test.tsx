import { fireEvent, render, screen } from "@testing-library/react";
import { EVERYONE_AUDIENCE, type PageTree, type TreePage, type TreeSection } from "@/models/hub";
import { partialMock } from "@/test/types";
import { PagesContainer } from "./PagesContainer";

let mockSearch = "";
let mockTree: PageTree;
let mockBefore: string | null = null;
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn() }),
  usePathname: () => "/hub/manage/pages",
  useSearchParams: () => new URLSearchParams(mockSearch),
}));
jest.mock("@/lib/navigation/backTrail", () => ({
  previousScreen: () => (mockBefore ? { url: mockBefore, label: "", scroll: 0 } : null),
  subscribeToTrail: () => () => undefined,
}));
jest.mock("@/components/auth", () => ({ useCanAccess: () => true }));
jest.mock("../../actions", () => ({}));
jest.mock("../../reader/useNewPage", () => ({ useNewPage: () => ({ busy: false, create: jest.fn() }) }));
jest.mock("../../hooks", () => ({
  useInvalidateHub: () => jest.fn(),
  usePageTree: () => ({ data: mockTree, isLoading: false, isError: false, refetch: jest.fn() }),
}));

const page = (title: string, mustRead = false): TreePage =>
  partialMock<TreePage>({ id: title, title, icon: null, status: "PUBLISHED", mustRead, agreed: 142, needed: 180, canChange: true, everAgreed: false });
const section = (name: string, pages: TreePage[]): TreeSection =>
  partialMock<TreeSection>({ id: name, name, icon: null, color: null, audience: EVERYONE_AUDIENCE, pages, canChange: true });

const open = (search = "") => {
  mockSearch = search;
  return render(<PagesContainer />);
};

describe("Manage hub's pages", () => {
  beforeEach(() => {
    mockBefore = null;
    mockTree = {
      sectionCount: 2,
      pageCount: 5,
      sections: [
        section("Policies", [page("Time off"), page("Travel"), page("Expenses"), page("Security basics", true)]),
        section("Offices", [page("Vilnius")]),
      ],
    };
  });

  it("shows a card's first pages and the rest on asking", () => {
    open();
    expect(screen.queryByText("Security basics")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "1 more page" }));
    expect(screen.getByText("Must read · 142 of 180")).toBeInTheDocument();
  });

  it("opens with only the must-read pages when the address says so", () => {
    open("mustRead=1");
    expect(screen.getByRole("checkbox", { name: "Only must read" })).toBeChecked();
    expect(screen.getByText("Security basics")).toBeInTheDocument();
    expect(screen.queryByText("Time off")).toBeNull();
    expect(screen.queryByText("Offices")).toBeNull();
  });

  it("drags nothing and offers no section card while a part is hidden", () => {
    open();
    expect(screen.getAllByRole("button", { name: "Drag to move" }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("button", { name: "New section" })).toHaveLength(2);
    fireEvent.click(screen.getByRole("checkbox", { name: "Only must read" }));
    expect(screen.queryByRole("button", { name: "Drag to move" })).toBeNull();
    expect(screen.getAllByRole("button", { name: "New section" })).toHaveLength(1);
  });

  it("invites the first section", () => {
    mockTree = { sectionCount: 0, pageCount: 0, sections: [] };
    open();
    expect(screen.getByText("Start your handbook")).toBeInTheDocument();
    expect(screen.queryByRole("checkbox")).toBeNull();
  });

  it("leads back to Settings when it was opened from there, to the hub otherwise", () => {
    const { unmount } = open();
    expect(screen.getByRole("link", { name: "Company hub" })).toHaveAttribute("href", "/hub");
    unmount();
    mockBefore = "/settings";
    open();
    expect(screen.getByRole("link", { name: "Settings" })).toBeInTheDocument();
  });
});
