import { isPublicBackendPath, PUBLIC_BACKEND_PREFIX_PATHS } from "./publicBackendPaths";

describe("the backend paths called without the session", () => {
  it("opens the link sent to a new email address whatever session this browser holds", () => {
    expect(isPublicBackendPath("/auth/email-change/peek")).toBe(true);
    expect(isPublicBackendPath("/auth/email-change/confirm")).toBe(true);
  });

  it("keeps the session on what a signed-in person asks", () => {
    expect(isPublicBackendPath("/auth/provider/person/start")).toBe(false);
    expect(isPublicBackendPath("/auth/step-up")).toBe(false);
  });

  it("lists each prefix once", () => {
    expect(new Set(PUBLIC_BACKEND_PREFIX_PATHS).size).toBe(PUBLIC_BACKEND_PREFIX_PATHS.length);
  });
});
