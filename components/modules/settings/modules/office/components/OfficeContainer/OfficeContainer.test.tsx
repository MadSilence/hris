import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { Office } from "@/models/office";
import OfficeContainer from "./OfficeContainer";

const push = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push }), useSearchParams: () => new URLSearchParams(), usePathname: () => "/" }));

const office = (over: Partial<Office>): Office => ({
  id: "o", name: "Office", archived: false, headquarters: false, assignedUsersCount: 0, ...over,
});
const offices = [
  office({ id: "vno", name: "Vilnius office", headquarters: true, country: "LT", city: "Vilnius", street: "Gedimino pr.", building: "20", postCode: "01103", assignedUsersCount: 31 }),
  office({ id: "tll", name: "Tallinn office", country: "EE" }),
  office({ id: "old", name: "Riga office", archived: true, country: "LV", archivedAt: "2025-11-03T10:00:00", archivedByName: "Lena Novak" }),
];
let answer: { data?: Office[]; error: unknown } = { data: offices, error: null };
jest.mock("@/components/modules/settings/modules/office/hooks/useOffice", () => ({
  useOffice: () => ({ ...answer, refetch: jest.fn() }),
}));
jest.mock("@/components/modules/settings/modules/legalEntity/hooks/useLegalEntity", () => ({
  useLegalEntity: () => ({ data: [] }),
}));
const mockHold = jest.fn();
jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: (input: unknown) => mockHold(input) }));
jest.mock("@/components/modules/settings/shared/unitLifecycle", () => ({ useRefreshUnits: () => jest.fn() }));
const mockImpact = jest.fn();
jest.mock("@/components/clients/apiClient", () => ({ internalApiClient: { get: (path: string) => mockImpact(path) } }));
const create = jest.fn();
jest.mock("@/components/modules/settings/modules/office/hooks/useCreateOfficeAction", () => ({
  useCreateOfficeAction: () => ({ mutate: create, isPending: false }),
}));
let mayEdit = true;
jest.mock("@/components/auth/useAccess", () => ({ useAccess: () => ({ access: {} }) }));
jest.mock("@/models/access", () => ({
  ...jest.requireActual("@/models/access"),
  canAccess: ({ action }: { action: string }) => action === "VIEW" || mayEdit,
}));

const rows = () => screen.getAllByRole("row").slice(1).map((row) => within(row).getByRole("link").textContent);

describe("Settings › Offices", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mayEdit = true;
    answer = { data: offices, error: null };
  });

  it("keeps the server's order, marks the headquarters and leaves archived offices out", () => {
    render(<OfficeContainer />);
    expect(rows()).toEqual(["Vilnius office", "Tallinn office"]);
    expect(screen.getAllByRole("img", { name: "Headquarters" })).toHaveLength(1);
    expect(screen.getByText("Gedimino pr. 20, 01103 Vilnius")).toBeInTheDocument();
    expect(screen.getByText("Lithuania")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Offices\s*2/ })).toHaveAttribute("aria-current", "page");
  });

  it("turns into the archived offices alone, and brings one back at once with Undo", async () => {
    mockImpact.mockResolvedValue({ pausedRules: [{ id: "a1" }] });
    mockHold.mockResolvedValue(true);
    render(<OfficeContainer />);
    fireEvent.click(screen.getByRole("button", { name: /Archived\s*1/ }));
    expect(rows()).toEqual(["Riga office"]);
    expect(screen.getAllByRole("cell").map((cell) => cell.textContent)).toEqual(
      ["Riga office", "Latvia", expect.stringContaining("Lena Novak"), "3 Nov 2025", "Unarchive"]);

    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Unarchive Riga office" })));
    expect(mockHold).toHaveBeenCalledWith(expect.objectContaining({
      kind: "OFFICE_UNARCHIVE", targetId: "old", message: "Riga office unarchived. 1 flow stays off",
    }));
    // The last one: the usual list is back, with it, and no chip.
    expect(rows()).toEqual(["Vilnius office", "Tallinn office", "Riga office"]);
    expect(screen.queryByRole("button", { name: /Archived/ })).toBeNull();

    act(() => mockHold.mock.calls[0][0].onUndone());
    expect(rows()).toEqual(["Vilnius office", "Tallinn office"]);
    expect(screen.getByRole("button", { name: /Archived\s*1/ })).toBeInTheDocument();
  });

  it("leaves an office archived when the server refuses to bring it back", async () => {
    mockImpact.mockRejectedValue(new Error("down"));
    mockHold.mockResolvedValue(false);
    render(<OfficeContainer />);
    fireEvent.click(screen.getByRole("button", { name: /Archived\s*1/ }));
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Unarchive Riga office" })));
    expect(mockHold).toHaveBeenCalledWith(expect.objectContaining({ message: "Riga office unarchived. We couldn’t check which flows stay off" }));
    expect(rows()).toEqual(["Riga office"]);
  });

  it("shows who reads only what is archived, with nothing to press", () => {
    mayEdit = false;
    answer = { data: [offices[2]], error: null };
    render(<OfficeContainer />);
    expect(screen.getByText("No active offices")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Archived\s*1/ }));
    expect(screen.getByRole("link", { name: "Riga office" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Unarchive/ })).toBeNull();
  });

  it("finds an office by its country's name, and says when nothing is called that", () => {
    render(<OfficeContainer />);
    const find = screen.getByRole("textbox", { name: "Find an office" });
    fireEvent.change(find, { target: { value: "eston" } });
    expect(rows()).toEqual(["Tallinn office"]);
    fireEvent.change(find, { target: { value: "Oslo" } });
    expect(screen.getByText("Nothing called “Oslo”")).toBeInTheDocument();
  });

  it("asks only for a name, and opens the new office", async () => {
    render(<OfficeContainer />);
    fireEvent.click(screen.getByRole("button", { name: "Add office" }));
    const dialog = screen.getByRole("dialog");
    const add = within(dialog).getByRole("button", { name: "Add office" });
    await act(async () => void fireEvent.click(add));
    expect(create).not.toHaveBeenCalled();
    expect(within(dialog).getByText("Please enter an office name.")).toBeInTheDocument();

    fireEvent.change(within(dialog).getByLabelText(/^Name/), { target: { value: " Oslo " } });
    await act(async () => void fireEvent.click(add));
    expect(create).toHaveBeenCalledWith(expect.objectContaining({ name: "Oslo", country: "" }), expect.anything());
    act(() => create.mock.calls[0][1].onSuccess({ status: ActionStatus.SUCCESS, data: { id: "osl" } }));
    expect(push).toHaveBeenCalledWith("/settings/general/offices/osl");
  });

  it("offers a reader neither Add nor Export", () => {
    mayEdit = false;
    render(<OfficeContainer />);
    expect(screen.queryByRole("button", { name: "Add office" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Export offices" })).toBeNull();
  });

  it("shows only the invitation before the first office, and only the message when it could not load", () => {
    answer = { data: [], error: null };
    const { unmount } = render(<OfficeContainer />);
    expect(screen.getByText("No offices yet")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).toBeNull();
    unmount();
    answer = { error: new Error("down") };
    render(<OfficeContainer />);
    expect(screen.getByText("We couldn’t load these settings")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Offices/ })).toBeNull();
  });
});
