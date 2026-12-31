import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { SectionDeleteImpact } from "@/models/hub";
import { deleteHubSectionAction } from "../../actions";
import { DeleteSectionDialog } from "./DeleteSectionDialog";

let mockImpact: { data?: SectionDeleteImpact; isLoading: boolean; isError: boolean };
jest.mock("../../actions", () => ({ deleteHubSectionAction: jest.fn() }));
jest.mock("../../hooks", () => ({
  useSectionDeleteImpact: () => mockImpact,
}));

const answered = (over: Partial<SectionDeleteImpact>) => {
  mockImpact = { data: { pages: 0, agreedPages: 0, firstAgreedPage: null, othersPages: 0, ...over }, isLoading: false, isError: false };
};
const office = { id: "s2", name: "Office" };
const onDone = jest.fn();
const open = (others = [office]) =>
  render(<DeleteSectionDialog section={{ id: "s1", name: "Travel" }} others={others} onClose={jest.fn()} onDone={onDone} />);

describe("DeleteSectionDialog", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (deleteHubSectionAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS });
  });

  it("deletes the section with its pages, and names the page that is archived instead", async () => {
    answered({ pages: 3, agreedPages: 1, firstAgreedPage: "Days off" });
    open();
    expect(screen.getByRole("dialog", { name: "Delete Travel?" })).toBeInTheDocument();
    expect(screen.getByText("It has 3 pages. One of them, Days off, has agreements, so it goes to Archived.")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Delete section" }));
    expect(deleteHubSectionAction).toHaveBeenCalledWith({ id: "s1", request: { movePagesTo: null, deletePages: true } });
    expect(onDone).toHaveBeenCalled();
  });

  it("moves the pages to the section picked", async () => {
    answered({ pages: 2 });
    open();
    await userEvent.click(screen.getByRole("radio", { name: "Keep the pages, move them to another section" }));
    await userEvent.click(screen.getByRole("button", { name: "Move pages and delete" }));
    expect(deleteHubSectionAction).toHaveBeenCalledWith({ id: "s1", request: { movePagesTo: "s2", deletePages: false } });
  });

  it("says why a section with other people's pages cannot be deleted", () => {
    answered({ pages: 3, othersPages: 2 });
    open();
    expect(screen.getByText(/2 pages in it were made by other people/)).toBeInTheDocument();
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete section" })).toBeDisabled();
  });

  it("offers no move where there is nowhere to move to, or nothing to move", () => {
    answered({ pages: 2 });
    const { unmount } = open([]);
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
    expect(screen.getByText("The pages go to the trash for 30 days")).toBeInTheDocument();
    unmount();
    answered({ pages: 0 });
    open();
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
    expect(screen.getByText("It has no pages.")).toBeInTheDocument();
  });

  it.each([
    [{ pages: 1 }, "The page goes to the trash for 30 days"],
    [{ pages: 2, agreedPages: 1, firstAgreedPage: "Days off" }, "The page goes to the trash for 30 days"],
  ])("says where the pages of the only section go: %j", (impact, line) => {
    answered(impact);
    open([]);
    expect(screen.getByText(line)).toBeInTheDocument();
  });

  it("does not promise the trash to a page that is archived", () => {
    answered({ pages: 1, agreedPages: 1, firstAgreedPage: "Days off" });
    open([]);
    expect(screen.queryByText(/to the trash/)).not.toBeInTheDocument();
  });

  it("stays open with the reason when the delete is refused", async () => {
    answered({ pages: 1 });
    (deleteHubSectionAction as jest.Mock).mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "Somebody changed it." });
    open();
    await userEvent.click(screen.getByRole("button", { name: "Delete section" }));
    expect(await screen.findByText("Somebody changed it.")).toBeInTheDocument();
    expect(onDone).not.toHaveBeenCalled();
  });
});
