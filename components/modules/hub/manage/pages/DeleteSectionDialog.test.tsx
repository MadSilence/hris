import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { SectionDeleteImpact, TreeSection } from "@/models/hub";
import { partialMock } from "@/test/types";
import { deleteHubSectionAction } from "../../actions";
import { DeleteSectionDialog } from "./PagesContainer";

let mockImpact: { data?: SectionDeleteImpact; isLoading: boolean; isError: boolean };
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock("../../actions", () => ({ deleteHubSectionAction: jest.fn() }));
jest.mock("../../hooks", () => ({
  unwrapHub: jest.requireActual("../../hooks/useHubMutation").unwrapHub,
  useSectionDeleteImpact: () => mockImpact,
}));
jest.mock("./PageTree", () => ({ PageTree: () => null }));
jest.mock("../audience", () => ({ AudienceDialog: () => null }));
jest.mock("../ManageFrame", () => ({ ManageFrame: () => null }));
jest.mock("../IconColorPicker", () => ({ IconColorPicker: () => null }));
jest.mock("../../reader/useNewPage", () => ({ useNewPage: () => ({}) }));

const section = (id: string, name: string, pages = 0) =>
  partialMock<TreeSection>({ id, name, pages: Array.from({ length: pages }, () => ({})) as TreeSection["pages"] });
const answered = (over: Partial<SectionDeleteImpact>) => {
  mockImpact = { data: { pages: 0, mustReadPages: 0, openRequests: 0, agreedPages: 0, ...over }, isLoading: false, isError: false };
};
const onDone = jest.fn();
const open = (others: TreeSection[], pages = 0) =>
  render(<DeleteSectionDialog section={section("s1", "Travel", pages)} others={others} onClose={jest.fn()} onDone={onDone} />);
const confirm = () => screen.getByRole("button", { name: "Delete section" });

describe("DeleteSectionDialog", () => {
  it("offers only a move when somebody agreed to a page, an archived one alone included", async () => {
    answered({ pages: 0, agreedPages: 1 });
    (deleteHubSectionAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS });
    open([section("s2", "Office")]);

    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Delete “Travel” and move its pages?" })).toBeInTheDocument();
    expect(screen.getByText(/People have agreed to 1 page of this section/)).toBeInTheDocument();

    await userEvent.click(confirm());
    expect(deleteHubSectionAction).toHaveBeenCalledWith({ id: "s1", request: { movePagesTo: "s2", deletePages: false } });
  });

  it("says another section is needed when there is none to move the pages to", () => {
    answered({ pages: 2, agreedPages: 2 });
    open([], 2);

    expect(screen.getByText(/there is no other section/)).toBeInTheDocument();
    expect(confirm()).toBeDisabled();
  });

  it("waits for the check, and says when it failed", () => {
    mockImpact = { data: undefined, isLoading: true, isError: false };
    const { unmount } = open([section("s2", "Office")], 1);
    expect(confirm()).toBeDisabled();
    unmount();

    mockImpact = { data: undefined, isLoading: false, isError: true };
    open([section("s2", "Office")], 1);
    expect(screen.getByText("What goes with this section could not be checked.")).toBeInTheDocument();
    expect(confirm()).toBeEnabled();
  });

  it("matches the title to the choice", async () => {
    answered({ pages: 2 });
    open([section("s2", "Office")], 2);
    expect(screen.getByRole("heading", { name: "Delete “Travel” and its 2 pages?" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("radio", { name: "Move its pages to another section" }));
    expect(screen.getByRole("heading", { name: "Delete “Travel” and move its pages?" })).toBeInTheDocument();
    expect(screen.queryByText(/Readers lose these pages/)).not.toBeInTheDocument();
  });

  it("stays open with the reason when the delete is refused", async () => {
    answered({ pages: 1 });
    (deleteHubSectionAction as jest.Mock).mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "Move its pages first." });
    open([section("s2", "Office")], 1);

    await userEvent.click(confirm());

    expect(await screen.findByText("Move its pages first.")).toBeInTheDocument();
    expect(onDone).not.toHaveBeenCalled();
  });
});
