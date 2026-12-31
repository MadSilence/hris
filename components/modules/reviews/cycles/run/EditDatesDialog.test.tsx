import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { updateCycleDatesAction } from "@/components/modules/reviews/actions/reviewCycleActions";
import type { Cycle, CycleKind } from "@/models/reviews";
import { partialMock } from "@/test/types";
import { EditDatesDialog } from "./RunDialogs";

jest.mock("@/components/modules/reviews/actions/reviewCycleActions", () => ({
  addPeersAction: jest.fn(),
  reassignReviewAction: jest.fn(),
  updateCycleDatesAction: jest.fn(),
}));
jest.mock("@/components/ui/UserPickerField/UserPickerField", () => ({ UserPickerField: () => null }));
jest.mock("@/components/ui/DatePicker", () => ({
  DatePicker: ({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) => (
    <input id={id} value={value} onChange={(e) => onChange(e.target.value)} />
  ),
}));

const update = jest.mocked(updateCycleDatesAction);
const peers = partialMock<CycleKind>({
  kind: "PEER", formId: "f1", opensOn: "2030-01-01", dueOn: "2030-02-01", opened: true,
  peerMode: "SUBJECT_NOMINATES", nominationDueOn: "2030-01-05", approvalDueOn: "2030-01-10",
});
const cycle = (kind: CycleKind) =>
  partialMock<Cycle>({ id: "c1", version: 3, kinds: [kind], sharingMode: "MANAGER_SHARES", releaseDate: null, releasedAt: null });
const show = (kind: CycleKind) =>
  render(<EditDatesDialog cycle={cycle(kind)} open onCloseAction={jest.fn()} onDoneAction={jest.fn()} />);

describe("EditDatesDialog", () => {
  it("moves the nomination and the approval date, and sends the ones left alone", async () => {
    update.mockResolvedValue({ status: ActionStatus.SUCCESS } as never);
    show(peers);
    fireEvent.change(screen.getByLabelText(/Nominated by/), { target: { value: "2030-01-08" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(update).toHaveBeenCalled());
    expect(update.mock.calls[0][0].kinds[0]).toMatchObject({
      nominationDueOn: "2030-01-08", approvalDueOn: "2030-01-10", dueOn: "2030-02-01",
    });
  });

  it("asks for neither when whoever runs the cycle chooses the peers", () => {
    show({ ...peers, peerMode: "ADMIN_SELECTS" });
    expect(screen.queryByLabelText(/Nominated by/)).not.toBeInTheDocument();
  });
});
