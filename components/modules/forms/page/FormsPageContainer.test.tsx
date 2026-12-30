import { fireEvent, render, screen } from "@testing-library/react";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import type { FormSummary } from "@/models/forms";
import { partialMock } from "@/test/types";
import { FormsPageContainer } from "./FormsPageContainer";

jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: jest.fn().mockResolvedValue(true) }));
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
  usePathname: () => "/forms",
  useSearchParams: () => new URLSearchParams(),
}));
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => true }));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useCurrentUser: () => ({ userId: "u1" }) }));
jest.mock("../actions", () => ({}));
jest.mock("../send", () => ({ SendFormDialog: () => null }));
let mockUsedBy: string | null = null;
const mockForm = partialMock<FormSummary>({ id: "f1", name: "Welcome", category: null, archivedAt: null });
jest.mock("../hooks", () => ({
  useForms: () => ({ data: [{ ...mockForm, usedBy: mockUsedBy }], isLoading: false, error: null }),
  useArchivedForms: () => ({ data: [], isLoading: false, error: null }),
  useInvalidateForms: () => jest.fn(),
}));
jest.mock("./FormCard", () => ({
  FormCard: (props: { onArchive: () => void; onDelete: () => void }) => (
    <>
      <button type="button" onClick={props.onArchive}>card archive</button>
      <button type="button" onClick={props.onDelete}>card delete</button>
    </>
  ),
}));

beforeEach(() => {
  mockUsedBy = null;
  jest.mocked(holdWithUndo).mockClear();
});

it("asks before the delete of a form", () => {
  render(<FormsPageContainer />);
  fireEvent.click(screen.getByRole("button", { name: "card delete" }));

  expect(screen.getByRole("alertdialog")).toBeInTheDocument();
});

it("archives a form at once, with Undo", () => {
  render(<FormsPageContainer />);
  fireEvent.click(screen.getByRole("button", { name: "card archive" }));

  expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  expect(holdWithUndo).toHaveBeenCalledWith(expect.objectContaining({ kind: "FORM_ARCHIVE", targetId: "f1", message: "Welcome archived" }));
});

it("says where a form in use is used instead of archiving it", () => {
  mockUsedBy = "New hire: first week";
  render(<FormsPageContainer />);
  fireEvent.click(screen.getByRole("button", { name: "card archive" }));

  expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  expect(holdWithUndo).not.toHaveBeenCalled();
});
