/**
 * @jest-environment node
 */
import { NextRequest } from "next/server";
import { providerService } from "@/api/modules/provider";
import { POST } from "./route";

const call = (body: object) =>
  POST(new NextRequest("http://localhost/api/auth/provider/person", { method: "POST", body: JSON.stringify(body) }), undefined);

describe("starting a provider round trip while signed in", () => {
  beforeEach(() => {
    jest.spyOn(providerService, "startForPerson").mockResolvedValue({ beginUrl: "https://auth.test/begin", originBinding: "b" });
  });
  afterEach(() => jest.restoreAllMocks());

  it.each(["CONNECT", "REAUTH", "DOMAIN_CONNECT"])("passes %s on and answers where to go", async (purpose) => {
    const res = await call({ purpose, provider: "GOOGLE", returnTo: "/settings/tech/login-and-sso" });

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ redirectUrl: "https://auth.test/begin" });
    expect(providerService.startForPerson).toHaveBeenCalledWith({
      purpose, provider: "GOOGLE", returnTo: "/settings/tech/login-and-sso",
    });
  });

  it.each(["SIGN_IN", "SIGNUP", undefined])("refuses %s, which starts signed out", async (purpose) => {
    expect((await call({ purpose, provider: "GOOGLE" })).status).toBe(400);
    expect(providerService.startForPerson).not.toHaveBeenCalled();
  });
});
