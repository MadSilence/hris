/**
 * @jest-environment node
 */
import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { ssoService } from "./ssoService";

jest.mock("@/api/clients/hrisApiClient/hrisApiClient", () => ({ hrisApiClient: { postWithResponse: jest.fn() } }));

const callback = () =>
  ssoService.callback({ subdomain: "acme", code: "c", state: "s", iss: null, stateCookie: "h", trustedDevice: null });

describe("what the backend made of the provider's answer", () => {
  it.each([
    [{ accessToken: "a", returnTo: "/people" }, "session"],
    [{ mfa: "CHALLENGE", challengeToken: "c", returnTo: "/people" }, "mfa"],
  ])("keeps the page the sign-in started from", async (data, kind) => {
    jest.mocked(hrisApiClient.postWithResponse).mockResolvedValue({ data, response: new Response(null) });

    expect(await callback()).toMatchObject({ kind, returnTo: "/people" });
  });
});
