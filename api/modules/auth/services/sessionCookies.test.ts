import type { NextResponse } from "next/server";

import { clearEmailCodeCookie, setEmailCodeCookie, setSessionCookies } from "@/api/modules/auth/services/sessionCookies";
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
