import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { Role } from "@/models/role/Role";
import { AddRolePeopleDialog } from "./AddRolePeopleDialog";

const mockApply = jest.fn();
jest.mock("@/components/audience/assignment/hooks/useAssignment", () => ({
  useApplyAssignment: () => ({ mutateAsync: mockApply, isPending: false, error: null }),
}));
jest.mock("@/components/modules/organization/hooks/usePeopleSearch", () => {
  const items = [
    { id: "1", firstName: "Anna", lastName: "Berg", email: "a@x", status: "ACTIVE", roles: [] },
    { id: "2", firstName: "Bob", lastName: "Lind", email: "b@x", status: "ACTIVE", roles: [{ id: "r" }] },
    { id: "3", firstName: "Gone", lastName: "Person", email: "g@x", status: "ARCHIVED", roles: [] },
  ];
  return { usePeopleSearchInfinite: () => ({ data: {}, items, hasNextPage: false }) };
});

const show = () => {
  const onClose = jest.fn();
  render(<AddRolePeopleDialog role={{ id: "r", name: "Recruiter" } as Role} onClose={onClose} />);
  return onClose;
};
const addAnna = () => {
  fireEvent.click(screen.getByRole("checkbox", { name: /Anna Berg/ }));
  fireEvent.click(screen.getByRole("button", { name: "Add 1 person" }));
};

describe("adding people to a role", () => {
  beforeEach(() => mockApply.mockReset());

  it("offers nobody who left, and nothing to tick for who has the role", () => {
    show();
    expect(screen.queryByText("Gone Person")).not.toBeInTheDocument();
    expect(screen.getByText("Bob Lind")).toBeInTheDocument();
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
  });

  it("asks for somebody when nobody is ticked", () => {
    show();
    fireEvent.click(screen.getByRole("button", { name: "Add people" }));
    expect(screen.getByText("Pick at least one person")).toBeInTheDocument();
    expect(mockApply).not.toHaveBeenCalled();
  });

  it("goes back to no dates", async () => {
    mockApply.mockResolvedValue({ created: [{}], skipped: [], failed: [] });
    show();
    fireEvent.click(screen.getByRole("button", { name: /Only for a while/ }));
    expect(screen.getByRole("textbox", { name: "From" })).toHaveValue("Today");
    fireEvent.click(screen.getByRole("button", { name: "Give it with no dates" }));
    addAnna();
    await waitFor(() => expect(mockApply).toHaveBeenCalledWith(expect.objectContaining({ effectiveFrom: null, effectiveTo: null })));
  });

  it("closes at once on Cancel, and not on Esc while somebody is ticked", () => {
    const onClose = show();
    fireEvent.click(screen.getByRole("checkbox", { name: /Anna Berg/ }));
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onClose).toHaveBeenCalled();
  });

  it("closes when everybody picked got the role", async () => {
    mockApply.mockResolvedValue({ created: [{}], skipped: [], failed: [] });
    const onClose = show();
    addAnna();
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("says who was passed over, and why, before it closes", async () => {
    mockApply.mockResolvedValue({
      created: [],
      skipped: [{ userId: "1", firstName: "Anna", lastName: "Berg", email: "a@x", reason: "USER_ARCHIVED" }],
      failed: [],
    });
    const onClose = show();
    addAnna();
    expect(await screen.findByText(/Anna Berg was not added/)).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(onClose).toHaveBeenCalled();
  });
});
