import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { Form, FormQuestion } from "@/models/forms";
import { partialMock } from "@/test/types";
import { showActionError } from "@/lib/errors/errorToast";
import { FormEditorContainer } from "./FormEditorContainer";

jest.mock("@/lib/errors/errorToast", () => ({ showActionError: jest.fn(), showSuccess: jest.fn(), showError: jest.fn() }));

let mockSearch = "";
let mockForm: Form;
const mockUpdate = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
  useSearchParams: () => new URLSearchParams(mockSearch),
}));
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => true }));
jest.mock("@/components/auth/useMayChange", () => ({ useMayChange: () => () => true }));
jest.mock("@/components/layout/AppFrame", () => ({ useAppFrame: jest.fn() }));
jest.mock("@/components/modules/archive", () => ({ useUnarchiveWithUndo: () => ({ start: jest.fn(), back: new Set() }) }));
jest.mock("@/components/modules/forms/actions", () => ({
  createFormAction: jest.fn(),
  updateFormAction: (args: unknown) => mockUpdate(args),
}));
jest.mock("@/components/modules/forms/hooks", () => ({
  formsQueryKeys: { root: ["FORMS"], list: ["FORMS", "LIST"], one: (id: string) => ["FORMS", "ONE", id] },
  useForm: () => ({ data: mockForm, error: null, refetch: jest.fn() }),
  useProfileFields: () => ({ data: [] }),
}));
jest.mock("@/components/modules/forms/send", () => ({ SendFormDialog: ({ open }: { open: boolean }) => (open ? <p>Send window</p> : null) }));
jest.mock("./FormEditorHeader", () => ({
  FormEditorHeader: ({ onSend }: { onSend: () => void }) => <button type="button" onClick={onSend}>Send</button>,
  FormEditorHeaderSkeleton: () => null,
}));

const question = (id: string, label: string): FormQuestion => ({ id, type: "SHORT_TEXT", label, description: null, required: false, options: [] });
const scrolledTo = jest.fn();
const open = (questions: FormQuestion[], search = "") => {
  mockSearch = search;
  mockForm = partialMock<Form>({ id: "f1", name: "Welcome", description: null, category: null, look: { colour: "ACCENT", icon: "TASK", header: "COLOR", headerFileId: null }, questions, version: 1, archivedAt: null, usedBy: null, timesSent: 0 });
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <FormEditorContainer formId="f1" />
    </QueryClientProvider>,
  );
};
const card = (id: string) => document.querySelector<HTMLElement>(`[data-question="${id}"]`) as HTMLElement;
const NEEDED = "Add the question text, or delete this question";

beforeEach(() => {
  jest.clearAllMocks();
  mockUpdate.mockResolvedValue({ status: ActionStatus.SUCCESS, data: { id: "f1", version: 2 } });
  Element.prototype.scrollIntoView = function scroll(this: Element) { scrolledTo(this.getAttribute("data-question")); };
});

it("marks every question with no text on Send, goes to the first, and opens no window", () => {
  open([question("a", "How was it?"), question("b", ""), question("c", "  ")]);
  expect(screen.queryByText(NEEDED)).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Send" }));

  expect(screen.getAllByText(NEEDED)).toHaveLength(2);
  expect(within(card("a")).queryByText(NEEDED)).not.toBeInTheDocument();
  expect(scrolledTo).toHaveBeenCalledTimes(1);
  expect(scrolledTo).toHaveBeenCalledWith("b");
  expect(card("b")).toHaveFocus();
  expect(screen.queryByText("Send window")).not.toBeInTheDocument();
});

it("takes the mark off a question as soon as it has text, and opens the window once all have it", async () => {
  open([question("b", "")]);
  fireEvent.click(screen.getByRole("button", { name: "Send" }));
  fireEvent.click(card("b"));
  fireEvent.change(within(card("b")).getByRole("textbox", { name: "Question" }), { target: { value: "Why?" } });
  expect(screen.queryByText(NEEDED)).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Send" }));
  expect(await screen.findByText("Send window")).toBeInTheDocument();
});

it("shows the empty questions at once when it was opened for them", async () => {
  open([question("a", "How was it?"), question("b", "")], "showEmpty=1");
  await waitFor(() => expect(scrolledTo).toHaveBeenCalledWith("b"));
  expect(within(card("b")).getByText(NEEDED)).toBeInTheDocument();
});

it("saves again on its own once the connection is back, and says it is gone only once", async () => {
  jest.useFakeTimers();
  try {
    mockUpdate.mockRejectedValue(new TypeError("Failed to fetch"));
    open([question("a", "How was it?")]);
    fireEvent.click(card("a"));
    fireEvent.change(within(card("a")).getByRole("textbox", { name: "Question" }), { target: { value: "How is it?" } });
    const pass = (ms: number) => act(async () => { await jest.advanceTimersByTimeAsync(ms); });
    for (let seconds = 0; seconds < 25; seconds++) await pass(1_000);
    expect(mockUpdate.mock.calls.length).toBeGreaterThan(1);
    expect(showActionError).toHaveBeenCalledTimes(1);

    mockUpdate.mockClear();
    mockUpdate.mockResolvedValue({ status: ActionStatus.SUCCESS, data: { id: "f1", version: 2 } });
    for (let seconds = 0; seconds < 30; seconds++) await pass(1_000);
    expect(mockUpdate).toHaveBeenCalledTimes(1);
  } finally {
    jest.useRealTimers();
  }
});
