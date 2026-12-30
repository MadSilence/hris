import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ActionStatus } from "@/components/models/ActionStatus";
import { remindCompanyAddressesAction } from "@/components/modules/companyAddress/actions/companyAddressActions";
import { FindCompanyContainer } from "./FindCompanyContainer";

jest.mock("@/components/modules/companyAddress/actions/companyAddressActions", () => ({ remindCompanyAddressesAction: jest.fn() }));

const remind = jest.mocked(remindCompanyAddressesAction);

const resend = async () => {
  render(<FindCompanyContainer />);
  await userEvent.type(screen.getByLabelText("Work email"), "ann@example.com");
  await userEvent.click(screen.getByRole("button", { name: "Email me my addresses" }));
  await userEvent.click(await screen.findByRole("button", { name: "resend" }));
};

describe("FindCompanyContainer — Resend", () => {
  it("claims no email it cannot know was sent", async () => {
    remind.mockResolvedValue({ status: ActionStatus.SUCCESS });
    await resend();

    expect(screen.getByRole("status")).toHaveTextContent("If a company uses this email, the list is on its way.");
    expect(screen.queryByText(/Sent again/)).not.toBeInTheDocument();
  });

  it("over the limit it stops offering, and says nothing was sent", async () => {
    remind.mockResolvedValueOnce({ status: ActionStatus.SUCCESS }).mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "Too many" });
    await resend();

    expect(await screen.findByText("Check your spam folder.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "resend" })).not.toBeInTheDocument();
  });
});
