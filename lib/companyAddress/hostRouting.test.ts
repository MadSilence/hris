import {
  COMPANY_LOGIN_ROUTE,
  LEAVE_FOR_ROOT_ROUTE,
  rootDestination,
  routeForHost,
  safeReturnPath,
} from "@/lib/companyAddress";

const web = { scheme: "http", rootDomain: "localhost:3000" };
const root = { kind: "root" } as const;
const acme = { kind: "company", subdomain: "acme" } as const;
const SIGNED_IN = true;
const SIGNED_OUT = false;
/** The root site opened with `APP_ROOT_SITE_OPEN=true`; closed is the default (`config/rootSite.ts`). */
const OPEN = true;

describe("routeForHost — the root, opened", () => {
  it.each(["/", "/login", "/pricing", "/signup", "/signup/verify", "/signup/company", "/login/find", "/login/problem",
    "/login/unknown", "/about"])(
    "shows %s",
    (path) => {
      expect(routeForHost(root, path, "", SIGNED_OUT, OPEN)).toEqual({ type: "next" });
    },
  );

  it.each([
    ["/trial", "", "/signup"],
    ["/trial", "?provider=GOOGLE", "/signup?provider=GOOGLE"],
    ["/trial/company", "", "/signup/company"],
  ])("sends the trial's old address %s%s to %s", (path, search, to) => {
    expect(routeForHost(root, path, search, SIGNED_OUT, OPEN)).toEqual({ type: "redirect", to });
  });

  it.each(["/dashboard", "/organization/people", "/settings/general/company", "/invite", "/login/reset",
    "/login/forgot", "/joining", COMPANY_LOGIN_ROUTE, LEAVE_FOR_ROOT_ROUTE])(
    "sends %s to step 1, because it belongs to a company — with a session or without",
    (path) => {
      expect(routeForHost(root, path, "", SIGNED_OUT, OPEN)).toEqual({ type: "redirect", to: "/login" });
      expect(routeForHost(root, path, "", SIGNED_IN, OPEN)).toEqual({ type: "redirect", to: "/login" });
    },
  );
});

describe("routeForHost — the root, closed (the default)", () => {
  it.each(["/", "/login", "/login?another=1", "/pricing", "/about", "/products", "/solutions", "/signup", "/signup/verify",
    "/signup/company", "/trial", "/trial/company", "/login/find", "/login/problem/more", "/login/unknown", "/dashboard",
    "/invite", "/login/reset", COMPANY_LOGIN_ROUTE, LEAVE_FOR_ROOT_ROUTE, "/anything"])(
    "answers %s with 404, with a session or without",
    (path) => {
      expect(routeForHost(root, path, "", SIGNED_OUT)).toEqual({ type: "notFound" });
      expect(routeForHost(root, path, "", SIGNED_IN)).toEqual({ type: "notFound" });
    },
  );

  it("still shows /login/problem, where a provider round trip that cannot be traced back ends", () => {
    expect(routeForHost(root, "/login/problem", "?code=E3", SIGNED_OUT)).toEqual({ type: "next" });
    expect(routeForHost(root, "/login/problem", "", SIGNED_IN)).toEqual({ type: "next" });
  });
});

describe("routeForHost — a company's address, the root closed (the default)", () => {
  it.each(["/pricing", "/signup", "/trial", "/login/find", "/login/problem", "/login/unknown", "/about",
    `${LEAVE_FOR_ROOT_ROUTE}/pricing`])(
    "answers the root's %s with 404 instead of sending the browser to the root",
    (path) => {
      expect(routeForHost(acme, path, "?address=acme", SIGNED_OUT)).toEqual({ type: "notFound" });
      expect(routeForHost(acme, path, "", SIGNED_IN)).toEqual({ type: "notFound" });
    },
  );

  it("keeps the company's own login, its steps and the app exactly as before", () => {
    expect(routeForHost(acme, "/login", "", SIGNED_OUT)).toEqual({ type: "rewrite", pathname: COMPANY_LOGIN_ROUTE });
    expect(routeForHost(acme, "/login/forgot", "", SIGNED_OUT)).toEqual({ type: "rewrite", pathname: `${COMPANY_LOGIN_ROUTE}/forgot` });
    expect(routeForHost(acme, "/", "", SIGNED_IN)).toEqual({ type: "redirect", to: "/dashboard" });
    expect(routeForHost(acme, "/dashboard", "", SIGNED_IN)).toEqual({ type: "next" });
    expect(routeForHost(acme, "/invite", "?token=x", SIGNED_OUT)).toEqual({ type: "next" });
  });
});

describe("routeForHost — a company's address", () => {
  it("renders the company login at /login, from its own route", () => {
    expect(routeForHost(acme, "/login", "?passwordChanged=1", SIGNED_OUT)).toEqual({
      type: "rewrite",
      pathname: COMPANY_LOGIN_ROUTE,
    });
  });

  it("gives the company login one address", () => {
    expect(routeForHost(acme, COMPANY_LOGIN_ROUTE, "?passwordChanged=1", SIGNED_OUT)).toEqual({
      type: "redirect",
      to: "/login?passwordChanged=1",
    });
  });

  it("opens the app at / for a session, and the login for nobody", () => {
    expect(routeForHost(acme, "/", "", SIGNED_IN)).toEqual({ type: "redirect", to: "/dashboard" });
    expect(routeForHost(acme, "/", "", SIGNED_OUT)).toEqual({ type: "redirect", to: "/login" });
  });

  /*
    Not a redirect: Next turns a middleware Location on its own origin into a relative one, and locally
    the root is that origin — `acme.localhost:3000/pricing` answered `Location: /pricing` in a loop.
  */
  it.each(["/pricing", "/signup", "/trial", "/login/find", "/login/problem", "/login/unknown"])("sends %s to the opened root through a route handler", (path) => {
    const route = routeForHost(acme, path, "?token=x", SIGNED_OUT, OPEN);

    expect(route).toEqual({ type: "rewrite", pathname: `${LEAVE_FOR_ROOT_ROUTE}${path}` });
    expect(rootDestination(`${LEAVE_FOR_ROOT_ROUTE}${path}`, "?token=x", web)).toBe(`http://localhost:3000${path}?token=x`);
  });

  it.each([
    ["/login", COMPANY_LOGIN_ROUTE],
    ["/login/forgot", `${COMPANY_LOGIN_ROUTE}/forgot`],
    ["/login/reset", `${COMPANY_LOGIN_ROUTE}/reset`],
    ["/login/second-step", `${COMPANY_LOGIN_ROUTE}/second-step`],
    ["/login/owner", `${COMPANY_LOGIN_ROUTE}/owner`],
  ])("renders the company's %s from its own route, signed in or out", (path, rewritten) => {
    expect(routeForHost(acme, path, "", SIGNED_OUT)).toEqual({ type: "rewrite", pathname: rewritten });
    expect(routeForHost(acme, path, "", SIGNED_IN)).toEqual({ type: "rewrite", pathname: rewritten });
  });

  it("gives the company's login steps one address each: the route's own name redirects to it", () => {
    expect(routeForHost(acme, `${COMPANY_LOGIN_ROUTE}/forgot`, "?a=1", SIGNED_OUT)).toEqual({ type: "redirect", to: "/login/forgot?a=1" });
  });

  it.each(["/dashboard", "/organization/people", "/settings/general/company"])("shows %s to a session", (path) => {
    expect(routeForHost(acme, path, "", SIGNED_IN)).toEqual({ type: "next" });
  });

  it("sends somebody signed out to the login before an app page renders, remembering where they were going", () => {
    expect(routeForHost(acme, "/organization/people/42/personal", "?tab=jobs", SIGNED_OUT)).toEqual({
      type: "redirect",
      to: "/login?next=%2Forganization%2Fpeople%2F42%2Fpersonal%3Ftab%3Djobs",
    });
  });

  it.each(["/invite", "/confirm-email", "/joining", "/form-link", "/link-expired", "/sign/abc", "/sign/copy/abc", "/m/sign", "/report-link/abc"])(
    "opens %s without a session — the link in the email is the credential",
    (path) => {
      expect(routeForHost(acme, path, "?token=x", SIGNED_OUT)).toEqual({ type: "next" });
    },
  );
});

it.each(["/api/auth/login", "/403"])("leaves %s alone on either host, with a session or without", (path) => {
  expect(routeForHost(root, path, "", SIGNED_OUT)).toEqual({ type: "next" });
  expect(routeForHost(acme, path, "", SIGNED_OUT)).toEqual({ type: "next" });
});

describe("rootDestination", () => {
  it.each([
    ["/leave-for-root//evil.example", "", "http://localhost:3000/"],
    ["/leave-for-root/dashboard", "", "http://localhost:3000/"],
    ["/leave-for-root", "?x=1", "http://localhost:3000/"],
    ["/somewhere-else/pricing", "", "http://localhost:3000/"],
    ["/leave-for-root/pricing", "?plan=pro", "http://localhost:3000/pricing?plan=pro"],
  ])("sends %j%j to %s and never to another host or a company page", (pathname, search, destination) => {
    expect(rootDestination(pathname, search, web)).toBe(destination);
  });
});

describe("safeReturnPath", () => {
  it.each([
    "/organization/people/42/personal?tab=jobs",
    "/settings/general/company",
    "/calendar#today",
  ])("follows %j, a page of the app on this host", (next) => {
    expect(safeReturnPath(next)).toBe(next);
  });

  it.each([
    [undefined],
    [""],
    ["dashboard"],
    ["//evil.example/dashboard"],
    ["/\\evil.example"],
    ["https://evil.example"],
    ["/\nevil"],
    ["/"],
    ["/login?next=/login"],
    ["/company-login"],
    ["/leave-for-root/pricing"],
    ["/api/users/me"],
    ["/pricing"],
    ["/login/reset?token=x"],
  ])("does not follow %j and opens the app instead", (next) => {
    expect(safeReturnPath(next)).toBe("/dashboard");
  });
});
