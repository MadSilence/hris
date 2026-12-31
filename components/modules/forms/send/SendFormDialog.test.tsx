import { fireEvent, render, screen } from "@testing-library/react";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import type { SendDraft } from "./sendDraft";
import { SendFormDialog } from "./SendFormDialog";

jest.mock("@/components/ui/DatePicker", () => ({ DatePicker: () => null }));
jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: jest.fn() }));
jest.mock("../hooks", () => ({ useInvalidateForms: () => jest.fn() }));
jest.mock("./useAudiencePreview", () => ({
  useAudiencePreview: () => ({ data: { count: 1, people: [{ id: "u1", name: "Ann Lee" }], fields: [] }, isFetching: false, isError: false }),
}));
jest.mock("./SendToField", () => ({
  SendToField: ({ onChange }: { onChange: (to: Partial<SendDraft>) => void }) => (
    <button type="button" onClick={() => onChange({ userIds: ["u1"] })}>Pick Ann</button>
  ),
}));

const pulse = { id: "f1", name: "Pulse", questionCount: 2 };

describe("SendFormDialog", () => {
  beforeEach(() => jest.mocked(holdWithUndo).mockReset());

  it("closes untouched on Esc", () => {
    const onOpenChange = jest.fn();
    render(<SendFormDialog open onOpenChange={onOpenChange} form={pulse} />);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("once something is filled in, Esc does nothing and Cancel closes at once", () => {
    const onOpenChange = jest.fn();
    render(<SendFormDialog open onOpenChange={onOpenChange} form={pulse} />);
    const message = screen.getByLabelText(/^Message/);
    message.textContent = "Thanks!";
    fireEvent.input(message);
    fireEvent.keyDown(message, { key: "Escape" });
    expect(onOpenChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
