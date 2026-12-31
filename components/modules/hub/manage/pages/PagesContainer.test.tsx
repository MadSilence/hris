import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { EVERYONE_AUDIENCE } from "@/models/hub";
import type { PageTree, TreePage } from "@/models/hub";
import { partialMock } from "@/test/types";
import { PagesContainer } from "./PagesContainer";

let mockSearch = "";
const mockReplace = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn(), replace: mockReplace }),
  usePathname: () => "/hub/manage/pages",
  useSearchParams: () => new URLSearchParams(mockSearch),
}));
jest.mock("../ManageFrame", () => ({ ManageFrame: ({ children }: { children: ReactNode }) => <>{children}</> }));
jest.mock("../../actions", () => ({}));
jest.mock("../../reader/useNewPage", () => ({ useNewPage: () => ({ busy: false, create: jest.fn() }) }));

const page = (id: string, mustRead: boolean): TreePage =>
  partialMock<TreePage>({ id, title: id, mustRead, status: "PUBLISHED", owner: null, agreed: 1, needed: 2, updatedAt: null });
const tree = partialMock<PageTree>({
  sectionCount: 2,
  pageCount: 3,
  sections: [
    partialMock<PageTree["sections"][number]>({ id: "s1", name: "Policies", color: null, icon: null, audience: EVERYONE_AUDIENCE, mustReadCount: 1, pages: [page("Travel", true), page("Lunch", false)] }),
    partialMock<PageTree["sections"][number]>({ id: "s2", name: "Offices", color: null, icon: null, audience: EVERYONE_AUDIENCE, mustReadCount: 0, pages: [page("Vilnius", false)] }),
  ],
});
jest.mock("../../hooks", () => ({
  ...jest.requireActual("../../hooks"),
  useInvalidateHub: () => jest.fn(),
  usePageTree: () => ({ data: tree, isLoading: false, isError: false }),
}));

describe("Manage hub, Pages", () => {
  beforeEach(() => mockReplace.mockReset());

  it("opens on the must-read pages when the address says so, and lets nothing be dragged there", () => {
    mockSearch = "mustRead=1";
    render(<PagesContainer />);
    expect(screen.getByRole("checkbox", { name: "Only must read" })).toBeChecked();
    expect(screen.getByText("Travel")).toBeInTheDocument();
    expect(screen.queryByText("Lunch")).not.toBeInTheDocument();
    expect(screen.queryByText("Offices")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Drag to move" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox", { name: "Only must read" }));
    expect(mockReplace).toHaveBeenCalledWith("/hub/manage/pages", { scroll: false });
  });

  it("shows the whole tree otherwise", () => {
    mockSearch = "";
    render(<PagesContainer />);
    expect(screen.getByText("Offices")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Drag to move" }).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("checkbox", { name: "Only must read" }));
    expect(mockReplace).toHaveBeenCalledWith("/hub/manage/pages?mustRead=1", { scroll: false });
  });
});
