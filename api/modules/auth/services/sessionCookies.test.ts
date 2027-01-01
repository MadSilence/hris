import type { NextResponse } from "next/server";

import {
  clearEmailCodeCookie,
  clearLoginNextCookie,
  clearProviderRoundTripCookies,
  clearSignupDraftCookie,
  clearSignupProviderCookie,
  clearSsoStateCookie,
  emailCodeBrowserToken,
  setEmailCodeCookie,
  setLoginNextCookie,
  setProviderRoundTripCookies,
  setSessionCookies,
  setSignupDraftCookie,
  setSignupProviderCookie,
  setSsoStateCookie,
} from "@/api/modules/auth/services/sessionCookies";
import { readRememberedCompany, rememberCompany } from "@/api/modules/companyAddress";

type CookieOptions = {
  name: string;
  domain?: string;
  value: string;
  httpOnly?: boolean;
  secure?: boolean;
  path?: string;
  sameSite?: string;
};

const responseCapturingCookies = () => {
  const written: CookieOptions[] = [];
  const res = { cookies: { set: (options: CookieOptions) => written.push(options) } } as unknown as NextResponse;
  return { res, written };
};

describe("session cookies", () => {
  /*
    A session belongs to the host it was signed in at. With no `Domain`, a cookie set on `acme.<root>`
    is never sent to `globex.<root>` — which is the isolation between companies' sessions in the browser.
    A `Domain` on any of these would hand one company's session to every other company's address.
  */
  it("stay on the host they were set at: no Domain on any of the three", () => {
    const { res, written } = responseCapturingCookies();

    setSessionCookies(res, { accessToken: "access", refreshToken: "refresh" });

    expect(written.map((c) => c.name).sort()).toEqual([
      "__Host-access_token",
      "__Host-has_session",
      "__Host-refresh_token",
    ]);
    written.forEach((cookie) => expect(cookie.domain).toBeUndefined());
  });

  /*
    The `__Host-` prefix is a promise the browser checks: Secure, Path=/, no Domain — or the cookie is
    silently dropped and the person is never signed in.
  */
  it("keep the promise the __Host- prefix makes: Secure and Path=/ on every one, the refresh token Strict", () => {
    const { res, written } = responseCapturingCookies();

    setSessionCookies(res, { accessToken: "access", refreshToken: "refresh" });

    written.forEach((cookie) => expect(cookie).toMatchObject({ secure: true, path: "/" }));
    expect(written.find((c) => c.name === "__Host-refresh_token")).toMatchObject({ sameSite: "strict" });
    expect(written.find((c) => c.name === "__Host-access_token")).toMatchObject({ sameSite: "lax" });
  });

  it("keep an emailed code to the browser that asked for ten minutes, Lax unless told otherwise", () => {
    const { res, written } = responseCapturingCookies();

    setEmailCodeCookie(res, "browser");
    setEmailCodeCookie(res, "browser", { sameSite: "strict" });
    clearEmailCodeCookie(res);
    clearEmailCodeCookie(res, { sameSite: "strict" });

    const code = { name: "__Host-code", httpOnly: true, secure: true, path: "/" };
    expect(written).toEqual([
      { ...code, value: "browser", sameSite: "lax", maxAge: 600 },
      { ...code, value: "browser", sameSite: "strict", maxAge: 600 },
      { ...code, value: "", sameSite: "lax", maxAge: 0 },
      { ...code, value: "", sameSite: "strict", maxAge: 0 },
    ]);
  });

  it("hold each step of signing in or up to this host, out of the page's reach, for as long as the step lives", () => {
    const { res, written } = responseCapturingCookies();

    setLoginNextCookie(res, "/tasks");
    setSignupDraftCookie(res, "draft");
    setSignupProviderCookie(res, "draft");
    setSsoStateCookie(res, "hash");
    setSsoStateCookie(res, "hash", { answeredByPost: true });
    setProviderRoundTripCookies(res, { originBinding: "binding", back: "/login" });

    const host = { httpOnly: true, secure: true, path: "/" };
    expect(written).toEqual([
      { ...host, name: "__Host-login-next", value: "/tasks", sameSite: "lax", maxAge: 600 },
      { ...host, name: "__Host-signup", value: "draft", sameSite: "strict", maxAge: 1800 },
      { ...host, name: "__Host-signup-provider", value: "draft", sameSite: "lax", maxAge: 600 },
      { ...host, name: "__Host-sso", value: "hash", sameSite: "lax", maxAge: 600 },
      { ...host, name: "__Host-sso", value: "hash", sameSite: "none", maxAge: 600 },
      { ...host, name: "__Host-provider-origin", value: "binding", sameSite: "lax", maxAge: 600 },
      { ...host, name: "__Host-provider-back", value: "/login", sameSite: "lax", maxAge: 600 },
    ]);
  });

  it("go when their step is over", () => {
    const { res, written } = responseCapturingCookies();

    clearLoginNextCookie(res);
    clearSignupDraftCookie(res);
    clearSignupProviderCookie(res);
    clearSsoStateCookie(res);
    clearProviderRoundTripCookies(res);

    expect(written).toHaveLength(6);
    written.forEach((cookie) => expect(cookie).toMatchObject({ value: "", maxAge: 0, httpOnly: true, secure: true, path: "/" }));
  });

  it("bind an emailed code to the value the browser already has, or to a new one nobody could guess", () => {
    expect(emailCodeBrowserToken({ get: () => ({ value: "mine" }) })).toBe("mine");
    const fresh = [1, 2].map(() => emailCodeBrowserToken({ get: () => undefined }));
    expect(fresh[0]).toHaveLength(43);
    expect(fresh[0]).not.toBe(fresh[1]);
  });

  it("remember the company on the parent domain, because the root is the one that reads it", () => {
    const { res, written } = responseCapturingCookies();

    rememberCompany(res, "acme");

    expect(written).toHaveLength(1);
    expect(written[0]).toMatchObject({ name: "last_company", value: "acme", domain: "localhost", httpOnly: true });
  });

  it("offer back the address that signed in before the one merely typed, and nothing that is not an address", () => {
    expect(readRememberedCompany("acme", "globex")).toBe("acme");
    expect(readRememberedCompany(undefined, "globex")).toBe("globex");
    expect(readRememberedCompany("Not An Address", undefined)).toBeNull();
    expect(readRememberedCompany(undefined, undefined)).toBeNull();
  });
});
