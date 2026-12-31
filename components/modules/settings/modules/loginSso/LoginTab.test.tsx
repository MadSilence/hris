import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { SecuritySettingsDTO } from "@/api/modules/mfa/dto";
import type { IdentityConnectionDTO } from "@/api/modules/identity/dto";
import { identityConnection } from "@/test/fixtures/identityConnection";
import { LoginTab } from "./LoginTab";

const saveSecurity = jest.fn();
const saveConnection = jest.fn();
const explain = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock("@/components/modules/mfa/actions", () => ({ updateSecuritySettingsAction: (body: unknown) => saveSecurity(body) }));
jest.mock("@/components/modules/identity/actions", () => ({ saveIdentityConnectionAction: (body: unknown) => saveConnection(body) }));
jest.mock("@/components/modules/identity/hooks", () => ({ useInvalidateIdentity: () => jest.fn() }));
jest.mock("@/lib/feedback/explainToast", () => ({ explain: (m: string) => explain(m) }));
jest.mock("./CoverageDialog", () => ({ CoverageDialog: () => null }));

const security = (over: Partial<SecuritySettingsDTO> = {}): SecuritySettingsDTO => ({
  mfaRequired: "PRIVILEGED",
  mfaRememberDays: 30,
  sessionIdleMinutes: 10080,
  privilegedCount: 6,
  requiredWithoutFactor: 2,
  privilegedWithoutFactor: 2,
  everyoneCount: 40,
  everyoneWithoutFactor: 30,
  version: "v1",
  ...over,
});

const show = (settings = security(), connection: IdentityConnectionDTO = identityConnection()) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <LoginTab settings={settings} connection={connection} />
    </QueryClientProvider>,
  );

const pick = (field: string, option: RegExp) => {
  fireEvent.click(screen.getByLabelText(field));
  fireEvent.click(screen.getByRole("option", { name: option }));
};

describe("LoginTab", () => {
  beforeEach(() => {
    explain.mockClear();
    saveSecurity.mockReset().mockResolvedValue({ status: "SUCCESS", data: security() });
    saveConnection.mockReset().mockResolvedValue({ status: "SUCCESS", data: identityConnection() });
  });

  it("turns the password off as Required, after saying who is logged out", async () => {
    show();
    fireEvent.click(screen.getByRole("switch", { name: "Password" }));

    expect(screen.getByText(/logs out everyone who logged in with a password/)).toBeInTheDocument();
    expect(saveConnection).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => expect(saveConnection).toHaveBeenCalledWith({ ssoMode: "REQUIRED", version: 1 }));
    expect(saveSecurity).not.toHaveBeenCalled();
  });

  it("turns the provider off as Off", async () => {
    show();
    fireEvent.click(screen.getByRole("switch", { name: "Okta" }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => expect(saveConnection).toHaveBeenCalledWith({ ssoMode: "OFF", version: 1 }));
  });

  it("keeps the last way on", () => {
    show(security(), identityConnection({ ssoMode: "OFF" }));
    fireEvent.click(screen.getByRole("switch", { name: "Password" }));

    expect(explain).toHaveBeenCalledWith("At least one way to log in stays on");
    expect(screen.getByRole("switch", { name: "Password" })).toBeChecked();
  });

  it("has the password alone while no provider is connected", () => {
    show(security(), identityConnection({ configured: false, provider: null, ssoMode: "OFF" }));
    expect(screen.getAllByRole("switch")).toHaveLength(1);
  });

  it("does not ask about the code where two-step login is required of nobody", () => {
    show();
    expect(screen.getByText(/6 people · 2 haven’t set it up/)).toBeInTheDocument();
    pick("Required for", /Nobody/);

    expect(screen.getByText("Each person decides whether to use it")).toBeInTheDocument();
    expect(screen.queryByLabelText("On the same device, ask for the code again")).not.toBeInTheDocument();
  });

  it("counts everyone, and says who a stricter rule logs out, before it is saved", () => {
    show();
    pick("Required for", /Everyone/);

    expect(screen.getByText(/40 people · 30 haven’t set it up/)).toBeInTheDocument();
    expect(screen.getByText(/Saving logs out the people it now covers/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "See who" })).not.toBeInTheDocument();
  });

  it("offers five idle times, and keeps an old one in hours", () => {
    show(security({ sessionIdleMinutes: 480 }));
    fireEvent.click(screen.getByLabelText("Log out people who haven’t used noddo for"));

    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["8 hours", "1 day", "3 days", "1 week", "2 weeks", "30 days"]);
  });

  it("does not offer 90 days between codes", () => {
    show();
    fireEvent.click(screen.getByLabelText("On the same device, ask for the code again"));
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Every time", "After 7 days", "After 14 days", "After 30 days"]);
  });
});
