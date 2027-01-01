import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { IdentitySettings } from "./IdentitySettings";
import { identityConnection } from "@/test/fixtures/identityConnection";
import type { IdentityConnectionDTO } from "@/api/modules/identity/dto";

let connection: IdentityConnectionDTO = identityConnection();
jest.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(address) }));
let address = "tab=sso";
const tokens = [{ id: "t1", publicId: "nod_1", createdAt: "2026-12-01T10:00:00Z", expiresAt: null, lastUsedAt: null, lastUsedIp: null,
  failureCount: 0, revokedAt: null, revokedReason: null }];
const post = jest.fn();
jest.mock("@/components/modules/identity/hooks", () => ({
  ...jest.requireActual("@/components/modules/identity/hooks/useLeaveForProvider"),
  useIdentityConnection: () => ({ data: connection, isLoading: false, error: null, refetch: jest.fn() }),
  useIdpGroups: () => ({ data: [], isLoading: false, error: null }),
  useScimTokens: () => ({ data: tokens, isLoading: false, error: null }),
  useInvalidateIdentity: () => jest.fn(),
}));
jest.mock("@/components/modules/settings/modules/roles/hooks/useRoles", () => ({ useRoles: () => ({ data: [] }) }));
jest.mock("@/components/providers/AppDataProvider", () => ({ useAppDataContext: () => ({ internalApiClient: { post: (url: string, body: unknown) => post(url, body) } }) }));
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
const explain = jest.fn();
jest.mock("@/lib/feedback/explainToast", () => ({ explain: (m: string) => explain(m) }));

/** The tab with one of its folded rows opened. */
const openRow = (title: string) => {
  render(<IdentitySettings/>);
  fireEvent.click(screen.getByRole("button", { name: new RegExp(`^${title}`) }));
};

/*
  The provider and its trusts are the System owner's alone. An Admin manages the rest of single sign-on, so sees the
  owner's fields as they are — never greyed — and, pressed, is told whose they are.
*/
describe("IdentitySettings — the owner's fields", () => {
  beforeEach(() => explain.mockClear());

  it("tells somebody who is not an owner whose the trust is, and leaves it as it was", () => {
    connection = identityConnection({ mayChangeProvider: false });
    openRow("Trust");

    const trust = screen.getByRole("checkbox", { name: /two-step/i });
    expect(trust).not.toBeDisabled();
    fireEvent.click(trust);

    expect(explain).toHaveBeenCalledWith("Only a System owner can change this");
    expect(trust).not.toBeChecked();
    expect(screen.queryByRole("button", { name: "Remove" })).not.toBeInTheDocument();
  });

  it("lets an owner change it", () => {
    connection = identityConnection({ mayChangeProvider: true });
    openRow("Trust");

    const trust = screen.getByRole("checkbox", { name: /two-step/i });
    fireEvent.click(trust);

    expect(explain).not.toHaveBeenCalled();
    expect(trust).toBeChecked();
  });
});

/* How many people's email here differs from the provider's — said on the row of the sync, and nothing at 0. */
describe("IdentitySettings — the provider's emails", () => {
  it("says how many people's email differs from the provider's", () => {
    connection = identityConnection({ scimEnabled: true, emailDriftCount: 3 });
    render(<IdentitySettings/>);

    expect(screen.getByText("On · 1 live token · 3 emails differ")).toBeInTheDocument();
  });

  it("uses the singular for one", () => {
    connection = identityConnection({ scimEnabled: true, emailDriftCount: 1 });
    render(<IdentitySettings/>);

    expect(screen.getByText("On · 1 live token · 1 email differs")).toBeInTheDocument();
  });

  it("says nothing when every email agrees", () => {
    connection = identityConnection({ scimEnabled: true, emailDriftCount: 0 });
    render(<IdentitySettings/>);

    expect(screen.getByText("On · 1 live token")).toBeInTheDocument();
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
    openRow("Connection");

    expect(screen.getByText("Recognized: Okta · OpenID Connect")).toBeInTheDocument();
    expect(screen.queryByLabelText("Identity provider")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Protocol")).not.toBeInTheDocument();
  });

  it("reads a new address on Save instead of saving it, then asks a provider without a name for its button's", async () => {
    connection = identityConnection();
    recognise.mockResolvedValue(recognised());
    openRow("Connection");

    fireEvent.change(screen.getByLabelText("Provider address"), { target: { value: " https://idp.acme.test/metadata " } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Recognized: Single sign-on · SAML 2.0")).toBeInTheDocument();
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
    openRow("Connection");

    fireEvent.change(screen.getByLabelText("Provider address"), { target: { value: "https://login.microsoftonline.com/t/v2.0" } });
    fireEvent.click(screen.getByRole("button", { name: "Read" }));
    expect(await screen.findByText("Recognized: Microsoft Entra ID · OpenID Connect")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Change the provider?")).toBeInTheDocument();
    expect(save).not.toHaveBeenCalled();
  });

  it("does not let somebody who is not an owner read another address", () => {
    connection = identityConnection({ mayChangeProvider: false });
    openRow("Connection");

    fireEvent.click(screen.getByLabelText("Provider address"));

    expect(explain).toHaveBeenCalledWith("Only a System owner can change this");
    expect(screen.queryByRole("button", { name: "Read" })).not.toBeInTheDocument();
  });
});

/* Okta's and Entra's addresses are the organisation's own: only the standard provider has the switch to trust one. */
describe("IdentitySettings — trusting the provider's email", () => {
  it("has no switch for Okta", () => {
    connection = identityConnection();
    openRow("Trust");

    expect(screen.getByRole("checkbox", { name: /two-step/i })).toBeInTheDocument();
    expect(screen.queryByRole("checkbox", { name: /trust the email/i })).not.toBeInTheDocument();
  });

  it("has the switch for another OpenID Connect provider", () => {
    connection = identityConnection({ provider: "OTHER", buttonName: "Acme ID" });
    openRow("Trust");

    expect(screen.getByRole("checkbox", { name: /trust the email/i })).toBeInTheDocument();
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
      "The identity provider answered: https://acme.okta.com The client secret was not checked: this provider doesn’t let it be tried without a login."));
  });
});

/* Nothing connected: the ways there are. Google and Microsoft leave for their page and come back to this tab. */
describe("IdentitySettings — nothing connected", () => {
  const none = (over: Partial<IdentityConnectionDTO> = {}) =>
    identityConnection({ configured: false, provider: null, issuer: null, clientId: null, clientSecretSet: false,
      domainProviders: ["GOOGLE"], version: null, ...over });

  beforeEach(() => {
    explain.mockClear();
    recognise.mockReset();
    save.mockReset().mockResolvedValue({ status: "SUCCESS", data: connection });
    post.mockReset().mockReturnValue(new Promise(() => undefined));
    address = "tab=sso";
  });

  it("offers only the providers this installation can connect", () => {
    connection = none();
    render(<IdentitySettings/>);

    expect(screen.getByRole("button", { name: /Google Workspace/ })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Microsoft 365/ })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Another provider/ })).toBeInTheDocument();
  });

  it("leaves for Google and asks to come back to this tab", () => {
    connection = none();
    render(<IdentitySettings/>);
    fireEvent.click(screen.getByRole("button", { name: /Google Workspace/ }));

    expect(post).toHaveBeenCalledWith("/auth/provider/person",
      { purpose: "DOMAIN_CONNECT", provider: "GOOGLE", returnTo: "/settings/tech/login-and-sso?tab=sso" });
  });

  it("says so when Google sent the person back without a connection", () => {
    connection = none();
    address = "tab=sso&provider=GOOGLE";
    render(<IdentitySettings/>);

    expect(screen.getByText("We couldn’t connect Google")).toBeInTheDocument();
  });

  it("tells somebody who is not an owner whose it is", () => {
    connection = none({ mayChangeProvider: false });
    render(<IdentitySettings/>);
    fireEvent.click(screen.getByRole("button", { name: /Google Workspace/ }));

    expect(explain).toHaveBeenCalledWith("Only a System owner can connect a provider");
    expect(post).not.toHaveBeenCalled();
  });

  it("asks another provider for one address, and for the rest once it is read", async () => {
    connection = none();
    recognise.mockResolvedValue({ status: "SUCCESS", data: { protocol: "OIDC", provider: "OKTA", issuer: "https://acme.okta.com",
      samlEntityId: null, samlSsoUrl: null, samlCertificateExpiresAt: null, linksRemoved: 0 } });
    render(<IdentitySettings/>);
    fireEvent.click(screen.getByRole("button", { name: /Another provider/ }));

    expect(screen.queryByLabelText("Client ID")).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Provider address"), { target: { value: "https://acme.okta.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Read" }));

    expect(await screen.findByText("Redirect URI · paste into Okta")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Client ID"), { target: { value: "client-1" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => expect(save).toHaveBeenCalledWith(
      { address: "https://acme.okta.com", clientId: "client-1", secretExpiresAt: "", version: null }));
  });
});

/* A part saves what it holds and nothing else, so two people in two parts do not undo each other. */
describe("IdentitySettings — the folded rows", () => {
  beforeEach(() => save.mockReset().mockResolvedValue({ status: "SUCCESS", data: connection }));

  it("saves the login page's part alone and folds it", async () => {
    connection = identityConnection();
    openRow("Login page and sessions");
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => expect(save).toHaveBeenCalledWith({ ssoSessionHours: 8, version: 1 }));
    await waitFor(() => expect(screen.queryByRole("button", { name: "Save" })).not.toBeInTheDocument());
  });

  it("has no connection to open for Google, which connects through our application", () => {
    connection = identityConnection({ provider: "GOOGLE_WORKSPACE", clientKind: "SHARED", hostedDomain: "acme.com" });
    render(<IdentitySettings/>);

    expect(screen.getByText("acme.com · nobody has logged in with it yet")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Connection/ })).not.toBeInTheDocument();
  });
});
