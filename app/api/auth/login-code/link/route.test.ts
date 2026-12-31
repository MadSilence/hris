/**
 * @jest-environment node
 */
import { NextRequest } from "next/server";
import { hrisAuthSessionService } from "@/api/modules/auth/services/hrisAuthSessionService";
import { ApiError } from "@/components/clients/exceptions";
import { LOGIN_NEXT_COOKIE } from "@/config/security/sessionCookieNames";
import { GET } from "./route";

const kept = new Map<string, string>();
jest.mock("next/headers", () => ({
  cookies: async () => ({ get: (name: string) => (kept.has(name) ? { name, value: kept.get(name) } : undefined) }),
}));

const open = () => GET(new NextRequest("http://acme.localhost:3000/api/auth/login-code/link?token=t", { headers: { host: "acme.localhost:3000" } }));
const landed = (res: Response) => {
  const url = new URL(res.headers.get("location") ?? "");
  return url.pathname + url.search;
};

describe("the one-click link in the login-code email", () => {
  const logIn = jest.spyOn(hrisAuthSessionService, "loginCodeLogIn");
  beforeEach(() => {
    kept.clear();
    logIn.mockResolvedValue({ kind: "mfa", mfa: "VERIFY", challengeToken: "c" } as never);
  });

  it("goes on to the page the code was asked for from, through the second step", async () => {
    kept.set(LOGIN_NEXT_COOKIE, "/tasks");
    expect(landed(await open())).toBe("/login/second-step?next=%2Ftasks");
  });

  it("follows no page of another site", async () => {
    kept.set(LOGIN_NEXT_COOKIE, "//evil.example");
    expect(landed(await open())).not.toContain("evil");
  });

  it("keeps the page when the link no longer works", async () => {
    kept.set(LOGIN_NEXT_COOKIE, "/tasks");
    logIn.mockRejectedValue(new ApiError("expired", { status: 422 } as never));
    expect(landed(await open())).toBe("/login?code=expired&next=%2Ftasks");
  });
});
