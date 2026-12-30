import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ChangePasswordModal, passwordChangeNavigation } from "./ChangePasswordModal";
import { ActionStatus } from "@/components/models/ActionStatus";
import { changePasswordAction } from "@/components/modules/auth/actions/changePasswordAction";
import { useLogoutAction } from "@/components/modules/auth/hooks/useLogoutAction";
import { partialMock } from "@/test/types";

jest.mock("@/components/modules/auth/actions/changePasswordAction");
jest.mock("@/components/modules/auth/hooks/useLogoutAction");

const mockedChange = changePasswordAction as jest.MockedFunction<typeof changePasswordAction>;
const mockedUseLogout = useLogoutAction as jest.MockedFunction<typeof useLogoutAction>;
const logout = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  logout.mockResolvedValue({ ok: true });
  mockedUseLogout.mockReturnValue(partialMock<ReturnType<typeof useLogoutAction>>({ mutateAsync: logout }));
  mockedChange.mockResolvedValue({ status: ActionStatus.SUCCESS });
  jest.spyOn(passwordChangeNavigation, "toLogin").mockImplementation(() => undefined);
});

const fillAndSubmit = async (current: string, next: string) => {
  const user = userEvent.setup();
  if (current) await user.type(screen.getByLabelText(/^current password/i), current);
  await user.type(screen.getByLabelText(/^new password/i), next);
  await user.click(screen.getByRole("button", { name: "Change password" }));
};

describe("ChangePasswordModal", () => {
  it("needs the current password", async () => {
    render(<ChangePasswordModal open onCloseAction={jest.fn()} />);

    await fillAndSubmit("", "tram lilac river");

    expect(await screen.findByText("Please enter your current password.")).toBeInTheDocument();
    expect(mockedChange).not.toHaveBeenCalled();
  });

  it("eleven characters are not sent, and the one live line says why; twelve are", async () => {
    render(<ChangePasswordModal open onCloseAction={jest.fn()} />);

    await fillAndSubmit("OldPass1!", "elevenchars");
    await waitFor(() => expect(screen.getByLabelText(/^new password/i)).toHaveAttribute("aria-invalid", "true"));
    expect(screen.getByLabelText(/^new password/i)).toHaveAccessibleDescription("At least 12 characters");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(mockedChange).not.toHaveBeenCalled();

    await fillAndSubmit("", "s");
    await waitFor(() => expect(mockedChange).toHaveBeenCalledWith({ currentPassword: "OldPass1!", newPassword: "elevencharss" }));
  });

  it("puts a wrong current password under that field and stays open", async () => {
    mockedChange.mockResolvedValue({
      status: ActionStatus.ERROR,
      code: "AUTH00004",
      errorMessage: "The current password is not correct.",
      fieldErrors: { currentPassword: "The current password is not correct." },
    });
    render(<ChangePasswordModal open onCloseAction={jest.fn()} />);

    await fillAndSubmit("Wrong1!!", "tram lilac river");

    // Under the field (the field's own error), not in a toast that slides away.
    const field = await screen.findByText("The current password is not correct.");
    expect(field.closest("p[role=alert]")).not.toBeNull();
    expect(logout).not.toHaveBeenCalled();
    expect(passwordChangeNavigation.toLogin).not.toHaveBeenCalled();
  });

  it("sends exactly the two fields, then signs out and goes to the sign-in screen", async () => {
    render(<ChangePasswordModal open onCloseAction={jest.fn()} />);

    await fillAndSubmit("OldPass1!", "tram lilac river");

    await waitFor(() =>
      expect(mockedChange).toHaveBeenCalledWith({ currentPassword: "OldPass1!", newPassword: "tram lilac river" }),
    );
    await waitFor(() => expect(passwordChangeNavigation.toLogin).toHaveBeenCalled());
    expect(logout).toHaveBeenCalled();
  });
});
