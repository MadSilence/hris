import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render as draw, screen, waitFor } from "@testing-library/react";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import type { FormSummary } from "@/models/forms";
import { partialMock } from "@/test/types";
import { FormsPageContainer } from "./FormsPageContainer";

jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: jest.fn().mockResolvedValue(true) }));
const mockPush = jest.fn();
const mockGet = jest.fn();
jest.mock("@/components/providers/AppDataProvider", () => ({
  useAppDataContext: () => ({ internalApiClient: { get: mockGet } }),
}));
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush, replace: jest.fn() }),
  usePathname: () => "/forms",
  useSearchParams: () => new URLSearchParams(),
}));
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => true }));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useCurrentUser: () => ({ userId: "u1" }) }));
jest.mock("../actions", () => ({}));
jest.mock("../send", () => ({ SendFormDialog: ({ open }: { open: boolean }) => (open ? <p>Send window</p> : null) }));
let mockUsedBy: string | null = null;
const mockForm = partialMock<FormSummary>({ id: "f1", name: "Welcome", category: null, archivedAt: null });
jest.mock("../hooks", () => ({
  formsQueryKeys: { one: (id: string) => ["FORMS", "ONE", id] },
  useForms: () => ({ data: [{ ...mockForm, usedBy: mockUsedBy }], isLoading: false, error: null }),
  useArchivedForms: () => ({ data: [], isLoading: false, error: null }),
  useInvalidateForms: () => jest.fn(),
}));
jest.mock("./FormCard", () => ({
  FormCard: (props: { onArchive: () => void; onDelete: () => void; onSend: () => void }) => (
    <>
      <button type="button" onClick={props.onArchive}>card archive</button>
      <button type="button" onClick={props.onDelete}>card delete</button>
      <button type="button" onClick={props.onSend}>card send</button>
    </>
  ),
}));

const render = (ui: React.ReactElement) => draw(<QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>);

beforeEach(() => {
  mockUsedBy = null;
  mockPush.mockClear();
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

it.each([
  ["opens the editor at a question with no text instead of the Send window", ["How was it?", " "], "/forms/f1?showEmpty=1"],
  ["opens the Send window when every question has its text", ["How was it?"], null],
])("%s", async (_, labels, href) => {
  mockGet.mockResolvedValue({ id: "f1", questions: labels.map((label, i) => ({ id: `q${i}`, label })) });
  render(<FormsPageContainer />);
  fireEvent.click(screen.getByRole("button", { name: "card send" }));

  if (href) {
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith(href));
    expect(screen.queryByText("Send window")).not.toBeInTheDocument();
  } else {
    expect(await screen.findByText("Send window")).toBeInTheDocument();
    expect(mockPush).not.toHaveBeenCalled();
  }
});
