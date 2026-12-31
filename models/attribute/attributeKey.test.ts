import { attributeIdOf, attributeKey } from "./attributeKey";

describe("a company field's key", () => {
  it("is read back as the id it was made from", () => {
    expect(attributeKey("a-1")).toBe("attr:a-1");
    expect(attributeIdOf(attributeKey("a-1"))).toBe("a-1");
  });

  it("is nothing for a key of another kind", () => {
    expect(attributeIdOf("sys:email")).toBeNull();
    expect(attributeIdOf(null)).toBeNull();
  });
});
