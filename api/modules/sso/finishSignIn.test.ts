/**
 * @jest-environment node
 */
import { NextResponse } from "next/server";
import { finishSignIn, keepSsoState } from "./finishSignIn";

const ORIGIN = "https://acme.noddo.test";
const where = (res: Response) => res.headers.get("location");

describe("after the company's own provider answered", () => {
  it("opens the page the person was going to", () => {
    const res = finishSignIn(ORIGIN, "acme", {
      kind: "session", tokens: { accessToken: "a", refreshToken: "r" }, returnTo: "/people?view=org",
    });
    expect(where(res)).toBe(`${ORIGIN}/people?view=org`);
  });

  it("carries that page through the second step", () => {
    const res = finishSignIn(ORIGIN, "acme", { kind: "mfa", mfa: "CHALLENGE", challengeToken: "c", returnTo: "/people" });
    expect(where(res)).toBe(`${ORIGIN}/login/second-step?next=%2Fpeople`);
  });

  it("never leaves the company's address", () => {
    const res = finishSignIn(ORIGIN, "acme", {
      kind: "session", tokens: { accessToken: "a", refreshToken: "r" }, returnTo: "//evil.test/x",
    });
    expect(where(res)?.startsWith(`${ORIGIN}/`)).toBe(true);
  });
});

describe("the cookie that binds an answer to the browser that asked", () => {
  const kept = (answeredByPost: boolean) => {
    const res = NextResponse.json({});
    keepSsoState(res, { redirectUrl: "https://idp.test", stateHash: "h", answeredByPost });
    return res.headers.get("set-cookie") ?? "";
  };

  it("rides a SAML answer, which is a cross-site POST", () => {
    expect(kept(true)).toMatch(/__Host-sso=h;.*Secure.*SameSite=none/i);
  });

  it("stays Lax where the answer is a navigation", () => {
    expect(kept(false)).toMatch(/SameSite=lax/i);
  });
});
