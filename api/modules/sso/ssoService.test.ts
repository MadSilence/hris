/**
 * @jest-environment node
 */
import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { ssoService } from "./ssoService";

jest.mock("@/api/clients/hrisApiClient/hrisApiClient", () => ({ hrisApiClient: { get: jest.fn(), postWithResponse: jest.fn() } }));

const callback = () =>
  ssoService.callback({ subdomain: "acme", code: "c", state: "s", iss: null, stateCookie: "h", trustedDevice: null });

describe("the buttons a company's login page and its invitation show", () => {
  const read = (sso: object) => jest.mocked(hrisApiClient.get).mockResolvedValue({ mode: "OFF", provider: null, ...sso });

  it("are the providers the backend names, and nothing it does not know", async () => {
    read({ sharedProviders: ["GOOGLE", "APPLE"] });
    expect(await ssoService.publicSso("acme")).toMatchObject({ sharedProviders: ["GOOGLE"], inviteProviders: ["GOOGLE"] });
  });

  it("the company's own Workspace is its company button on the login, and stays Google on an invitation", async () => {
    read({ mode: "OPTIONAL", provider: "GOOGLE_WORKSPACE", sharedProviders: ["GOOGLE"] });
    expect(await ssoService.publicSso("acme")).toMatchObject({ sharedProviders: [], inviteProviders: ["GOOGLE"] });
  });

  it("are none when nobody could say, so the password form still opens", async () => {
    jest.mocked(hrisApiClient.get).mockRejectedValue(new Error("down"));
    expect(await ssoService.publicSso("acme")).toMatchObject({ mode: "OFF", sharedProviders: [], inviteProviders: [] });
  });
});

describe("what the backend made of the provider's answer", () => {
  it.each([
    [{ accessToken: "a", returnTo: "/people" }, "session"],
    [{ mfa: "CHALLENGE", challengeToken: "c", returnTo: "/people" }, "mfa"],
  ])("keeps the page the sign-in started from", async (data, kind) => {
    jest.mocked(hrisApiClient.postWithResponse).mockResolvedValue({ data, response: new Response(null) });

    expect(await callback()).toMatchObject({ kind, returnTo: "/people" });
  });
});
