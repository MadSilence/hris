import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { RegistrationContainer } from "./RegistrationContainer";
import { useTrialService } from "@/components/modules/trial/hooks/useTrialService";
import { ApiError } from "@/components/clients/exceptions";
import { partialMock } from "@/test/types";

jest.mock("@/components/modules/trial/hooks/useTrialService");

const completeWithProvider = jest.fn();
beforeEach(() => {
  completeWithProvider.mockReset();
  jest.mocked(useTrialService).mockReturnValue(partialMock<ReturnType<typeof useTrialService>>({ completeWithProvider }));
});

const draft = { provider: "MICROSOFT" as const, email: "ada@acme.test", firstName: "Ada", lastName: "Lovelace" };

describe("RegistrationContainer — back from a provider", () => {
  it("who the provider says this is, names filled in, and no password", () => {
    render(<RegistrationContainer rootDomain="localhost:3000" providerDraft={draft} />);

    expect(screen.getByText("You’re continuing with Microsoft.")).toBeInTheDocument();
    expect(screen.getByText("ada@acme.test")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Not you?" })).toHaveAttribute("href", "/api/auth/register/provider-forget");
    expect(screen.getByLabelText(/First name/)).toHaveValue("Ada");
    expect(screen.getByLabelText(/Last name/)).toHaveValue("Lovelace");
    expect(screen.queryByLabelText(/Password/)).not.toBeInTheDocument();
  });

  it("sends the names and the company, not a password", async () => {
    // Never settles: the browser would leave for the new address here, which jsdom cannot do.
    completeWithProvider.mockReturnValue(new Promise(() => undefined));
    render(<RegistrationContainer rootDomain="localhost:3000" providerDraft={draft} />);

    await userEvent.type(screen.getByLabelText(/Company name/), "Acme");
    await userEvent.click(screen.getByRole("button", { name: "Create my company" }));

    expect(completeWithProvider).toHaveBeenCalledWith({ firstName: "Ada", lastName: "Lovelace", companyName: "Acme", subdomain: "acme" });
  });

  const create = () => userEvent.click(screen.getByRole("button", { name: "Create my company" }));
  const sent = () => completeWithProvider.mock.lastCall?.[0];

  it("takes any name and shows the address made from it", async () => {
    completeWithProvider.mockReturnValue(new Promise(() => undefined));
    render(<RegistrationContainer rootDomain="localhost:3000" providerDraft={draft} />);

    await userEvent.type(screen.getByLabelText(/Company name/), "Müller & Söhne, Inc.");
    expect(screen.getByLabelText(/Company address/)).toHaveValue("muller-sohne-inc");
    expect(screen.getByText(".localhost:3000")).toBeInTheDocument();
    await create();

    expect(sent()).toMatchObject({ companyName: "Müller & Söhne, Inc.", subdomain: "muller-sohne-inc" });
  });

  it("an address of the person's own no longer follows the name, until it is emptied", async () => {
    render(<RegistrationContainer rootDomain="localhost:3000" providerDraft={draft} />);
    const name = screen.getByLabelText(/Company name/);
    const address = screen.getByLabelText(/Company address/);

    await userEvent.type(name, "Acme");
    await userEvent.clear(address);
    await userEvent.type(address, "Acme Berlin");
    await userEvent.type(name, " Labs");
    expect(address).toHaveValue("acme-berlin");

    await userEvent.clear(address);
    await userEvent.tab();
    expect(address).toHaveValue("acme-labs");
  });

  it("a taken address says so at its field, and another one goes", async () => {
    completeWithProvider.mockRejectedValueOnce(new ApiError("taken", { status: 409, code: "C00003" }));
    render(<RegistrationContainer rootDomain="localhost:3000" providerDraft={draft} />);
    await userEvent.type(screen.getByLabelText(/Company name/), "Acme");
    await create();

    expect(await screen.findByText("This address is taken. Try another one.")).toBeInTheDocument();
    const address = screen.getByLabelText(/Company address/);
    expect(address).toBeInvalid();

    completeWithProvider.mockReturnValue(new Promise(() => undefined));
    await userEvent.type(address, "-2");
    expect(screen.queryByText("This address is taken. Try another one.")).not.toBeInTheDocument();
    await create();
    expect(sent()).toMatchObject({ companyName: "Acme", subdomain: "acme-2" });
  });

  it("asks for an address when the name gives none", async () => {
    render(<RegistrationContainer rootDomain="localhost:3000" providerDraft={draft} />);
    await userEvent.type(screen.getByLabelText(/Company name/), "株式会社");
    await create();

    expect(screen.getByText("Enter an address for your company.")).toBeInTheDocument();
    expect(completeWithProvider).not.toHaveBeenCalled();
  });

  it("a draft that ran out says nothing was created, and starts again by forgetting it", () => {
    render(<RegistrationContainer rootDomain="localhost:3000" providerDraft="expired" />);

    expect(screen.getByRole("heading", { name: "This step has expired" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Start again" })).toHaveAttribute("href", "/api/auth/register/provider-forget");
  });
});
