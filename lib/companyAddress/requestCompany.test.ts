import { companyOfRequest } from "@/lib/companyAddress";

describe("companyOfRequest", () => {
  it("is the label of the host the browser asked for, before the proxy's own", () => {
    expect(companyOfRequest(new Headers({ host: "acme.localhost:3000" }))).toBe("acme");
    expect(companyOfRequest(new Headers({ host: "web:3000", "x-forwarded-host": "acme.localhost:3000" }))).toBe("acme");
  });

  it.each(["localhost:3000", "www.localhost:3000", "auth.localhost:3000", "acme.elsewhere.test"])("is nobody on %s", (host) => {
    expect(companyOfRequest(new Headers({ host }))).toBeNull();
  });

  it("is nobody without a host", () => {
    expect(companyOfRequest(new Headers())).toBeNull();
  });
});
