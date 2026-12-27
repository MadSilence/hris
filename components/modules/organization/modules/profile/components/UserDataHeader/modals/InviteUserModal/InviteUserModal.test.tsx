import { errorCodes } from "@/lib/errors/codes";
import * as React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { InviteUserModal } from "./InviteUserModal";
import { ActionStatus } from "@/components/models/ActionStatus";
import { registerStepUpDialog } from "@/components/modules/mfa/stepUp";
import { inviteUserAction } from "@/components/modules/organization/modules/profile/actions/userLifecycleActions/userLifecycleActions";
import { showActionError, showSuccess } from "@/lib/errors/errorToast";

jest.mock("@/components/modules/organization/modules/profile/actions/userLifecycleActions/userLifecycleActions");
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({
  useCurrentUser: () => ({ user: { email: "me@acme.com" } }),
}));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn(), showActionError: jest.fn() }));

beforeEach(() => {
  jest.clearAllMocks();
  (inviteUserAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS });
});

const renderModal = (props: Partial<React.ComponentProps<typeof InviteUserModal>> = {}) => {
  const onClose = jest.fn();
  const onInvited = jest.fn();
  render(
    <InviteUserModal
      open
      userId="u1"
      fullName="Ada Lovelace"
      firstName="Ada"
      pronouns="SHE"
      email={null}
      onCloseAction={onClose}
      onInvitedAction={onInvited}
      {...props}
    />,
  );
  return { onClose, onInvited };
};

describe("InviteUserModal", () => {
  it("stays an invitation while it closes, though the caller already knows the person is invited", () => {
    const props = { open: true, userId: "u1", fullName: "Ada Lovelace", firstName: "Ada", email: "ada@example.com",
      onCloseAction: jest.fn(), onInvitedAction: jest.fn() };
    const { rerender } = render(<InviteUserModal {...props} isResend={false} />);

    rerender(<InviteUserModal {...props} isResend />);

    expect(screen.getByRole("heading", { name: "Invite Ada" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Resend invitation" })).not.toBeInTheDocument();
  });

  it("asks for the work email when the person has none, in the login's words", async () => {
    renderModal();

    expect(screen.getByText("Ada has no work email yet. Add it and we’ll send her the invite.")).toBeInTheDocument();
    expect(screen.getByLabelText("Work email")).toHaveAttribute("placeholder", "name@acme.com");
    fireEvent.click(screen.getByRole("button", { name: "Send invite" }));
    expect(await screen.findByText("Enter your email.")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Work email"), { target: { value: "ada@acme" } });
    expect(screen.queryByText("Enter your email.")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Send invite" }));
    expect(await screen.findByText("Enter a valid email, like anna@company.com.")).toBeInTheDocument();
    expect(inviteUserAction).not.toHaveBeenCalled();
  });

  it("names the address on record and what happens next, with no field and no ✕", () => {
    renderModal({ email: "ada@example.com", pronouns: null });

    expect(screen.queryByLabelText("Work email")).not.toBeInTheDocument();
    expect(screen.getByText("ada@example.com")).toBeInTheDocument();
    expect(screen.getByText(/They set their password and log in; their profile stops being a draft\./)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Close" })).not.toBeInTheDocument();
  });

  it("says the invite went out, and keeps the dialog open when it did not", async () => {
    const { onClose } = renderModal({ email: "ada@example.com" });
    fireEvent.click(screen.getByRole("button", { name: "Send invite" }));
    await waitFor(() => expect(showSuccess).toHaveBeenCalledWith("Invite sent to Ada"));
    expect(onClose).toHaveBeenCalled();

    jest.clearAllMocks();
    (inviteUserAction as jest.Mock).mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "Down" });
    fireEvent.click(screen.getByRole("button", { name: "Send invite" }));
    await waitFor(() => expect(showActionError).toHaveBeenCalled());
  });

  it("sends now with the address typed into it", async () => {
    const { onClose, onInvited } = renderModal();

    fireEvent.change(screen.getByLabelText("Work email"), { target: { value: "ada@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Send invite" }));

    await waitFor(() =>
      expect(inviteUserAction).toHaveBeenCalledWith({ userId: "u1", email: "ada@example.com", sendOn: null }),
    );
    await waitFor(() => expect(onInvited).toHaveBeenCalled());
    expect(onClose).toHaveBeenCalled();
  });

  it("hands the invitation as it now stands to the caller, so the header can show it at once", async () => {
    const state = { accountStatus: "DRAFT", inviteSentAt: null, scheduledFor: "2026-11-02" };
    (inviteUserAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS, data: state });
    const { onInvited } = renderModal({ email: "ada@example.com" });

    fireEvent.click(screen.getByRole("button", { name: "Send invite" }));

    await waitFor(() => expect(onInvited).toHaveBeenCalledWith(state));
  });

  it("does not resend the address already on record", async () => {
    renderModal({ email: "ada@example.com" });

    fireEvent.click(screen.getByRole("button", { name: "Send invite" }));

    await waitFor(() =>
      expect(inviteUserAction).toHaveBeenCalledWith({ userId: "u1", email: null, sendOn: null }),
    );
  });

  it("asks to confirm it is you for a protected account, and then sends", async () => {
    registerStepUpDialog((resolve) => resolve(true));
    (inviteUserAction as jest.Mock)
      .mockResolvedValueOnce({ status: ActionStatus.ERROR, code: errorCodes.auth.STEP_UP_REQUIRED, errorMessage: "Confirm it is you." })
      .mockResolvedValue({ status: ActionStatus.SUCCESS });
    const { onClose } = renderModal();

    fireEvent.change(screen.getByLabelText("Work email"), { target: { value: "ada@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Send invite" }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(inviteUserAction).toHaveBeenCalledTimes(2);
    expect(showActionError).not.toHaveBeenCalled();
    registerStepUpDialog(null);
  });

  it("needs a day before it schedules", async () => {
    renderModal({ email: "ada@example.com" });

    fireEvent.click(screen.getByLabelText("On a date"));
    fireEvent.click(await screen.findByRole("button", { name: "Schedule" }));

    expect(await screen.findByText("Pick the day to send it.")).toBeInTheDocument();
    expect(inviteUserAction).not.toHaveBeenCalled();
  });
});
