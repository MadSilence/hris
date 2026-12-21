import { buildPublishRequest } from "./publishRequest";

const base = { firstPublish: false, mustRead: true, draftAgreeBy: "2026-12-20" };

describe("buildPublishRequest", () => {
  it("publishes changes as a fix that keeps every agreement and the page's date", () => {
    expect(buildPublishRequest(base)).toEqual({ kind: "FIX", whatChanged: [], agreeBy: "2026-12-20" });
  });

  it("a first publish asks by the page's date, and by none when it has none", () => {
    expect(buildPublishRequest({ ...base, firstPublish: true })).toEqual({ kind: "NEW_VERSION", whatChanged: [], agreeBy: "2026-12-20" });
    expect(buildPublishRequest({ ...base, firstPublish: true, draftAgreeBy: null }).agreeBy).toBeNull();
  });

  it("a page nobody has to agree to carries no date", () => {
    expect(buildPublishRequest({ ...base, mustRead: false }).agreeBy).toBeNull();
  });
});
