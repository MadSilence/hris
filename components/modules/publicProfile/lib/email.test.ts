import { shortenEmailMiddle } from "./email";

describe("a long work email on the card", () => {
  it("stays whole when it fits", () => {
    expect(shortenEmailMiddle("kate@acme.com")).toBe("kate@acme.com");
  });

  it("gives way in the middle of the name, keeping the domain whole", () => {
    const short = shortenEmailMiddle("alexandra-marie.fitzgerald-hamilton@acme.com");
    expect(short).toBe("alexandra-marie.fitz…@acme.com");
    expect(short).toHaveLength(30);
    expect(short.endsWith("@acme.com")).toBe(true);
  });

  it("leaves what is no email, or a domain too long to keep, as it was", () => {
    expect(shortenEmailMiddle("a".repeat(40))).toBe("a".repeat(40));
    const longDomain = `kate@${"d".repeat(40)}.com`;
    expect(shortenEmailMiddle(longDomain)).toBe(longDomain);
  });
});
