import * as React from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { duplicateReviewFormAction } from "@/components/modules/reviews/actions/reviewFormActions";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import type { ReviewFormSummary } from "@/models/reviews";
import { partialMock } from "@/test/types";
import { ReviewFormsContainer } from "./ReviewFormsContainer";

jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: jest.fn().mockResolvedValue(true) }));
const push = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push }), useSearchParams: () => new URLSearchParams(window.location.search) }));
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => true }));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useCurrentUser: () => ({ userId: "u1" }) }));
jest.mock("@/components/auth/PermissionGate", () => ({ PermissionGate: () => null }));
jest.mock("@/components/modules/reviews/actions/reviewFormActions");
jest.mock("./AddReviewFormDialog", () => ({ AddReviewFormDialog: () => null }));
let mockForms: ReviewFormSummary[] = [];
jest.mock("@/components/modules/reviews/hooks", () => ({
  useReviewForms: () => ({ data: mockForms, isLoading: false, error: null }),
  useInvalidateReviewForms: () => jest.fn(),
}));
jest.mock("@/components/ui/RowActionsMenu", () => {
  const Item = ({ children, onClick }: { children: React.ReactNode; onClick: () => void }) => (
    <button type="button" role="menuitem" onClick={onClick}>{children}</button>
  );
  return { RowActionsMenu: ({ children }: { children: React.ReactNode }) => <div>{children}</div>, RowAction: Item, RowActionDestructive: Item };
});

const form = (over: Partial<ReviewFormSummary> = {}) =>
  partialMock<ReviewFormSummary>({ id: "f1", name: "Self review", questionCount: 5, updatedAt: "2026-12-01T09:00:00", archivedAt: null, ...over });
const pick = (name: string) => fireEvent.click(screen.getByRole("menuitem", { name }));

describe("ReviewFormsContainer", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.history.replaceState(null, "", "/reviews/forms");
    mockForms = [form()];
  });

  it("asks before duplicating, then opens the copy", async () => {
    jest.mocked(duplicateReviewFormAction).mockResolvedValue({ status: ActionStatus.SUCCESS, data: partialMock({ id: "copy" }) });
    render(<ReviewFormsContainer />);
    pick("Duplicate");

    const dialog = screen.getByRole("alertdialog");
    expect(duplicateReviewFormAction).not.toHaveBeenCalled();
    await act(async () => { fireEvent.click(within(dialog).getByRole("button", { name: "Duplicate" })); });

    expect(duplicateReviewFormAction).toHaveBeenCalledWith("f1");
    expect(push).toHaveBeenCalledWith("/reviews/forms/copy");
  });

  it("Delete asks first", () => {
    render(<ReviewFormsContainer />);
    pick("Delete");

    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  });

  it("archives at once, with Undo", () => {
    render(<ReviewFormsContainer />);
    pick("Archive");

    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(holdWithUndo).toHaveBeenCalledWith(
      expect.objectContaining({ kind: "REVIEW_FORM_ARCHIVE", targetId: "f1", message: "Self review archived" }),
    );
  });

  it("unarchives at once, with Undo", async () => {
    window.history.replaceState(null, "", "/reviews/forms?view=archived");
    mockForms = [form(), form({ id: "f2", name: "Old review", archivedAt: "2026-11-02T10:00:00" })];
    render(<ReviewFormsContainer />);
    expect(screen.queryByText("Self review")).not.toBeInTheDocument();
    await act(async () => pick("Unarchive"));

    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(holdWithUndo).toHaveBeenCalledWith(expect.objectContaining({ kind: "REVIEW_FORM_UNARCHIVE", targetId: "f2" }));
  });

  it("offers Archive on a live form only", () => {
    render(<ReviewFormsContainer />);
    expect(screen.queryByRole("menuitem", { name: "Unarchive" })).not.toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Archive" })).toBeInTheDocument();
  });
});
