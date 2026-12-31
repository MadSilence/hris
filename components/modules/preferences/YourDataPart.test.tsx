import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { exportPersonalData } from "@/components/modules/organization/modules/profile/actions/exportPersonalData";
import { showError, showSuccess } from "@/lib/errors/errorToast";
import { YourDataPart } from "./YourDataPart";

jest.mock("@/components/modules/organization/modules/profile/actions/exportPersonalData", () => ({ exportPersonalData: jest.fn() }));
jest.mock("@/components/modules/userSettings/actions", () => ({ updateUserSettingsAction: jest.fn() }));
jest.mock("@/lib/errors/errorToast", () => ({ showError: jest.fn(), showSuccess: jest.fn() }));

const download = jest.mocked(exportPersonalData);

describe("My preferences: one's own data", () => {
  it("downloads the reader's own file and says so", async () => {
    download.mockResolvedValue(undefined);
    render(<YourDataPart userId="me" />);

    await userEvent.click(screen.getByRole("button", { name: /Download/ }));

    expect(download).toHaveBeenCalledWith("me");
    await waitFor(() => expect(showSuccess).toHaveBeenCalledWith("Your data downloaded"));
  });

  it("shows why when it was refused", async () => {
    const refusal = new Error("no");
    download.mockRejectedValue(refusal);
    render(<YourDataPart userId="me" />);

    await userEvent.click(screen.getByRole("button", { name: /Download/ }));

    await waitFor(() => expect(showError).toHaveBeenCalledWith(refusal));
    expect(showSuccess).not.toHaveBeenCalled();
  });
});
