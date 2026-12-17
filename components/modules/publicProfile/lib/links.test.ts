import { isLink, linkForField, linkHandle, linkSite, normalizeLink, normalizeLinkedin } from "./links";

describe("links on the public profile", () => {
  it("adds the scheme a person leaves out", () => {
    expect(normalizeLink("dribbble.com/kate")).toBe("https://dribbble.com/kate");
    expect(normalizeLink("http://kate.dev")).toBe("http://kate.dev");
    expect(normalizeLink("  ")).toBe("");
  });

  it("reads a bare LinkedIn handle as the profile", () => {
    expect(normalizeLinkedin("katewilson")).toBe("https://www.linkedin.com/in/katewilson");
    expect(normalizeLinkedin("linkedin.com/in/kate")).toBe("https://linkedin.com/in/kate");
  });

  it("takes only what the server takes", () => {
    expect(isLink("https://dribbble.com/kate")).toBe(true);
    expect(isLink("https://localhost")).toBe(false);
    expect(isLink("https://kate wilson.com")).toBe(false);
    expect(isLink("ftp://files.acme.com")).toBe(false);
    expect(isLink(normalizeLink("not a link"))).toBe(false);
  });

  it("shows the handle on the card and the address without its scheme in the field", () => {
    expect(linkHandle("https://www.linkedin.com/in/katewilson/")).toBe("katewilson");
    expect(linkHandle("https://kate.dev")).toBe("kate.dev");
    expect(linkForField("https://www.dribbble.com/kate/")).toBe("dribbble.com/kate");
  });

  it("knows the site for its icon", () => {
    expect(linkSite("https://www.linkedin.com/in/kate")).toBe("linkedin");
    expect(linkSite("x.com/kate")).toBe("x");
    expect(linkSite("https://kate.dev")).toBe("other");
  });
});
