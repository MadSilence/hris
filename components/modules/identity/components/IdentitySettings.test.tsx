import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { IdentitySettings } from "./IdentitySettings";
import { identityConnection } from "@/test/fixtures/identityConnection";
import type { IdentityConnectionDTO } from "@/api/modules/identity/dto";

let connection: IdentityConnectionDTO = identityConnection();
jest.mock("@/components/modules/identity/hooks", () => ({
  useIdentityConnection: () => ({ data: connection, isLoading: false, error: null, refetch: jest.fn() }),
  useIdpGroups: () => ({ data: [], isLoading: false, error: null }),
  useScimTokens: () => ({ data: [], isLoading: false, error: null }),
  useInvalidateIdentity: () => jest.fn(),
}));
jest.mock("@/components/modules/settings/modules/roles/hooks/useRoles", () => ({ useRoles: () => ({ data: [] }) }));
jest.mock("@/components/providers/AppDataProvider", () => ({ useAppDataContext: () => ({ internalApiClient: {} }) }));
const recognise = jest.fn();
const save = jest.fn();
jest.mock("@/components/modules/identity/actions", () => ({
  issueScimTokenAction: jest.fn(),
  mapIdpGroupAction: jest.fn(),
  recogniseIdentityAddressAction: (body: unknown) => recognise(body),
  removeIdentityConnectionAction: jest.fn(),
  revokeScimTokenAction: jest.fn(),
  saveIdentityConnectionAction: (body: unknown) => save(body),
  testIdentityConnectionAction: () => testConnection(),
}));
const testConnection = jest.fn();
const success = jest.fn();
jest.mock("@/lib/errors/errorToast", () => ({
  showSuccess: (m: string) => success(m),
  showActionError: jest.fn(),
}));
jest.mock("@/components/modules/mfa/stepUp", () => ({
  withStepUp: <T,>(run: () => Promise<T>) => run(),
  withStepUpAction: <T,>(run: () => Promise<T>) => run(),
}));
const explain = jest.fn();
jest.mock("@/lib/feedback/explainToast", () => ({ explain: (m: string) => explain(m) }));

/*
  The provider and its trusts are the System Owner's alone. An Admin manages the rest of single sign-on, so sees the
  owner's fields as they are — never greyed — and, pressed, is told whose they are.
*/
describe("IdentitySettings — the owner's fields", () => {
  beforeEach(() => explain.mockClear());

  it("tells somebody who is not an owner whose the trust is, and leaves it as it was", () => {
    connection = identityConnection({ mayChangeProvider: false });
    render(<IdentitySettings/>);

    const trust = screen.getByRole("checkbox", { name: /two-step/i });
    expect(trust).not.toBeDisabled();
    fireEvent.click(trust);

    expect(explain).toHaveBeenCalledWith("Only a System Owner can change this.");
    expect(trust).not.toBeChecked();
    expect(screen.queryByRole("button", { name: "Remove" })).not.toBeInTheDocument();
  });

  it("lets an owner change it", () => {
    connection = identityConnection({ mayChangeProvider: true });
    render(<IdentitySettings/>);

    const trust = screen.getByRole("checkbox", { name: /two-step/i });
    fireEvent.click(trust);

    expect(explain).not.toHaveBeenCalled();
    expect(trust).toBeChecked();
  });
});

/* How many people's email here differs from the provider's — said on the SCIM panel, and nothing at 0. */
describe("IdentitySettings — the provider's emails", () => {
  it("says how many people's email differs from the provider's", () => {
    connection = identityConnection({ scimEnabled: true, emailDriftCount: 3 });
    render(<IdentitySettings/>);

    expect(screen.getByText("3 people's emails differ from the provider's")).toBeInTheDocument();
  });

  it("uses the singular for one", () => {
    connection = identityConnection({ scimEnabled: true, emailDriftCount: 1 });
    render(<IdentitySettings/>);

    expect(screen.getByText("1 person's email differs from the provider's")).toBeInTheDocument();
  });

  it("says nothing when every email agrees", () => {
    connection = identityConnection({ scimEnabled: true, emailDriftCount: 0 });
    render(<IdentitySettings/>);

    expect(screen.queryByText(/differ.* from the provider's/)).not.toBeInTheDocument();
  });
});

/*
  One address decides the provider and the protocol: nothing is chosen. A new address is read before it is saved, so
  what it is — and how many links saving it removes — is seen first.
*/
describe("IdentitySettings — one address, the provider read from it", () => {
  const recognised = (over: object = {}) => ({
    status: "SUCCESS",
    data: { protocol: "SAML", provider: "OTHER", issuer: null, samlEntityId: "https://idp.acme.test",
      samlSsoUrl: "https://idp.acme.test/sso", samlCertificateExpiresAt: null, linksRemoved: 0, ...over },
  });

  beforeEach(() => {
    recognise.mockReset();
    save.mockReset().mockResolvedValue({ status: "SUCCESS", data: connection });
  });

  it("shows what the stored address is, with no provider or protocol to pick", () => {
    connection = identityConnection();
    render(<IdentitySettings/>);

    expect(screen.getByText("Recognised: Okta, OpenID Connect")).toBeInTheDocument();
    expect(screen.queryByLabelText("Identity provider")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Protocol")).not.toBeInTheDocument();
  });

  it("reads a new address on Save instead of saving it, then asks a provider without a name for its button's", async () => {
    connection = identityConnection();
    recognise.mockResolvedValue(recognised());
    render(<IdentitySettings/>);

    fireEvent.change(screen.getByLabelText("Identity provider address"), { target: { value: " https://idp.acme.test/metadata " } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Recognised: another provider, SAML 2.0")).toBeInTheDocument();
    expect(recognise).toHaveBeenCalledWith({ address: "https://idp.acme.test/metadata" });
    expect(save).not.toHaveBeenCalled();
    expect(screen.queryByLabelText("Client ID")).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Login button name"), { target: { value: "Acme ID" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => expect(save).toHaveBeenCalled());
    const body = save.mock.calls[0][0];
    expect(body).toMatchObject({ address: "https://idp.acme.test/metadata", buttonName: "Acme ID" });
    expect(body).not.toHaveProperty("provider");
    expect(body).not.toHaveProperty("protocol");
    expect(body).not.toHaveProperty("clientId");
  });

  it("warns, with the number, before an address that removes links is saved", async () => {
    connection = identityConnection({ linkedCount: 4 });
    recognise.mockResolvedValue(recognised({ protocol: "OIDC", provider: "ENTRA", linksRemoved: 4 }));
    render(<IdentitySettings/>);

    fireEvent.change(screen.getByLabelText("Identity provider address"), { target: { value: "https://login.microsoftonline.com/t/v2.0" } });
    fireEvent.click(screen.getByRole("button", { name: "Read" }));
    expect(await screen.findByText("Recognised: Microsoft Entra ID, OpenID Connect")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Change the provider?")).toBeInTheDocument();
    expect(save).not.toHaveBeenCalled();
  });

  it("does not let somebody who is not an owner read another address", () => {
    connection = identityConnection({ mayChangeProvider: false });
    render(<IdentitySettings/>);

    fireEvent.click(screen.getByLabelText("Identity provider address"));

    expect(explain).toHaveBeenCalledWith("Only a System Owner can change this.");
    expect(screen.queryByRole("button", { name: "Read" })).not.toBeInTheDocument();
  });
});

/* Okta's and Entra's addresses are the organisation's own: only the standard provider has the switch to trust one. */
describe("IdentitySettings — trusting the provider's email", () => {
  it("has no switch for Okta", () => {
    connection = identityConnection();
    render(<IdentitySettings/>);

    expect(screen.queryByRole("checkbox", { name: /trust the email/i })).not.toBeInTheDocument();
  });

  it("has the switch for another OpenID Connect provider", async () => {
    connection = identityConnection();
    recognise.mockResolvedValue({ status: "SUCCESS", data: { protocol: "OIDC", provider: "OTHER", issuer: "https://id.acme.test",
      samlEntityId: null, samlSsoUrl: null, samlCertificateExpiresAt: null, linksRemoved: 0 } });
    render(<IdentitySettings/>);

    fireEvent.change(screen.getByLabelText("Identity provider address"), { target: { value: "https://id.acme.test" } });
    fireEvent.click(screen.getByRole("button", { name: "Read" }));

    expect(await screen.findByRole("checkbox", { name: /trust the email/i })).toBeInTheDocument();
  });
});

/* Test connection says what the provider made of the client secret, in the reader's language. */
describe("IdentitySettings — testing the connection", () => {
  it("says the secret was not checked where the provider cannot try it", async () => {
    connection = identityConnection();
    testConnection.mockResolvedValue({ status: "SUCCESS",
      data: { ok: true, message: "The identity provider answered: https://acme.okta.com", secret: "NOT_CHECKED" } });
    render(<IdentitySettings/>);

    fireEvent.click(screen.getByRole("button", { name: "Test connection" }));

    await waitFor(() => expect(success).toHaveBeenCalledWith(
      "The identity provider answered: https://acme.okta.com The client secret was not checked: this provider doesn't let it be tried without a login."));
  });
});
