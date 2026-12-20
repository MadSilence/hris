import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { TimeOffPolicy } from "@/models/timeOff";
import { partialMock } from "@/test/types";
import { ActivateRestoredPolicyModal } from "./ActivateRestoredPolicyModal";

const policy = partialMock<TimeOffPolicy>({ id: "p1", name: "Annual Leave", restored: true });

describe("ActivateRestoredPolicyModal", () => {
  it("gives the share of the running period unless another answer is picked", async () => {
    const onActivate = jest.fn().mockResolvedValue(undefined);
    const onClose = jest.fn();
    render(<ActivateRestoredPolicyModal policy={policy} isLoading={false} onActivate={onActivate} onClose={onClose} />);
    expect(screen.getByRole("radio", { name: "The share for the days still ahead" })).toBeChecked();

    fireEvent.click(screen.getByRole("radio", { name: "Nothing until the next period" }));
    fireEvent.click(screen.getByRole("button", { name: "Activate" }));
    expect(onActivate).toHaveBeenCalledWith("NEXT_PERIOD");
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("stays open with the refusal", async () => {
    const onClose = jest.fn();
    render(
      <ActivateRestoredPolicyModal
        policy={policy}
        isLoading={false}
        onActivate={jest.fn().mockRejectedValue(new Error("Archive the other one first"))}
        onClose={onClose}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Activate" }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});
