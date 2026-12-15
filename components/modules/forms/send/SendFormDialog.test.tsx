import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import type { SendDraft } from "./sendDraft";
import { SendFormDialog } from "./SendFormDialog";

jest.mock("@/components/ui/DatePicker", () => ({ DatePicker: () => null }));
jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: jest.fn() }));
jest.mock("../hooks", () => ({ useInvalidateForms: () => jest.fn() }));
jest.mock("./useAudiencePreview", () => ({
  useAudiencePreview: () => ({ data: { count: 1, people: [{ id: "u1", name: "Ann Lee" }] }, isFetching: false, isError: false }),
}));
jest.mock("./SendToField", () => ({
  SendToField: ({ onChange }: { onChange: (to: Partial<SendDraft>) => void }) => (
    <button type="button" onClick={() => onChange({ userIds: ["u1"] })}>Pick Ann</button>
  ),
}));

const pulse = { id: "f1", name: "Pulse", questionCount: 2 };

describe("SendFormDialog", () => {
  beforeEach(() => jest.mocked(holdWithUndo).mockReset());

  it("closes untouched without asking", () => {
    const onOpenChange = jest.fn();
    render(<SendFormDialog open onOpenChange={onOpenChange} form={pulse} />);
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.queryByText("Save your changes?")).not.toBeInTheDocument();
  });

  it("asks Save your changes? once filled, and Don't save closes it", () => {
    const onOpenChange = jest.fn();
    render(<SendFormDialog open onOpenChange={onOpenChange} form={pulse} />);
    fireEvent.change(screen.getByPlaceholderText("A few words for the people who get the form"), { target: { value: "Thanks!" } });
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByText("Save your changes?")).toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /Don.t save/ }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("Save sends the form through the window's own Send", async () => {
    jest.mocked(holdWithUndo).mockResolvedValue(true);
    const onOpenChange = jest.fn();
    render(<SendFormDialog open onOpenChange={onOpenChange} form={pulse} />);
    fireEvent.click(screen.getByRole("button", { name: "Pick Ann" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(holdWithUndo).toHaveBeenCalledWith(expect.objectContaining({ kind: "FORM_SEND", targetId: "f1" })));
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
  });
});
