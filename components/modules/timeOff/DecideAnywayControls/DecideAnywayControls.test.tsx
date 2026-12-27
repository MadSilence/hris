import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";

import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { DecideAnywayControls } from "./DecideAnywayControls";

const mutateAsync = jest.fn();
const showSuccess = jest.fn();

jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: jest.fn() }));
jest.mock("@/components/modules/timeOff/lib/useInvalidateLeave", () => ({ useInvalidateLeave: () => jest.fn() }));
jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffRequests/hooks/useDecideAnyway", () => ({
  useDecideAnyway: () => ({ mutateAsync, isPending: false }),
}));

jest.mock("@/components/modules/settings/modules/time/timeOff/timeOffRequests/hooks/useRejectTimeOffRequest", () => ({
  useRejectTimeOffRequest: () => ({ mutateAsync: jest.fn(), isPending: false }),
}));

jest.mock("@/components/modules/notifications/hooks/useNotifications", () => ({
  useInvalidateNotifications: () => jest.fn(),
}));

jest.mock("@/lib/errors/errorToast", () => ({
  showSuccess: (message: string) => showSuccess(message),
}));

beforeEach(() => {
  mutateAsync.mockReset();
  jest.mocked(holdWithUndo).mockReset().mockResolvedValue(true);
  showSuccess.mockReset();
  mutateAsync.mockResolvedValue({ status: "SUCCESS" });
});

const target = { startDate: "2026-12-08", endDate: "2026-12-10", policyName: "Annual leave", firstName: "Adaeze", version: 3 };

describe("DecideAnywayControls", () => {
  it("names the approver waited on and never says Reject", () => {
    render(<DecideAnywayControls requestId="req-1" target={target} waitingOn="Kasper" />);

    expect(screen.getByText("Kasper hasn’t answered yet. You can decide instead.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Decline" })).toBeInTheDocument();
    expect(screen.queryByText(/reject/i)).not.toBeInTheDocument();
  });

  it("approves over the chain, held for Undo", async () => {
    const onDecided = jest.fn();
    render(<DecideAnywayControls requestId="req-1" target={target} waitingOn="Kasper" onDecided={onDecided} />);

    fireEvent.click(screen.getByRole("button", { name: "Approve" }));

    await waitFor(() =>
      expect(holdWithUndo).toHaveBeenCalledWith(
        expect.objectContaining({
          kind: "TIME_OFF_APPROVE_ANYWAY",
          targetId: "req-1",
          payload: { notifyApprovers: false, version: 3 },
          message: "Approved Adaeze’s time off",
        }),
      ),
    );
    await waitFor(() => expect(onDecided).toHaveBeenCalled());
    expect(mutateAsync).not.toHaveBeenCalled();
  });

  it("declines through the Decline window, with its comment", async () => {
    render(<DecideAnywayControls requestId="req-1" target={target} />);

    fireEvent.click(screen.getByRole("button", { name: "Decline" }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("Decline Adaeze’s time off?")).toBeInTheDocument();
    fireEvent.change(within(dialog).getByLabelText(/Comment/), { target: { value: "Too short notice" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Decline" }));

    await waitFor(() =>
      expect(mutateAsync).toHaveBeenCalledWith({ requestId: "req-1", decision: "REJECT", comment: "Too short notice", version: 3 }),
    );
    await waitFor(() => expect(showSuccess).toHaveBeenCalledWith("Time off declined"));
  });

  it("hands a refused approval to the caller", async () => {
    jest.mocked(holdWithUndo).mockImplementation(async ({ onRefused }) => {
      onRefused?.({ status: ActionStatus.ERROR, errorMessage: "Only somebody who manages this person's time off can decide." });
      return false;
    });
    const onError = jest.fn();
    render(<DecideAnywayControls requestId="req-1" target={target} onError={onError} />);

    fireEvent.click(screen.getByRole("button", { name: "Approve" }));

    await waitFor(() => expect(onError).toHaveBeenCalledWith("Only somebody who manages this person's time off can decide."));
  });
});
