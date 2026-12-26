import { displayName, givenName, initialsOf, legalName } from "./personName";

describe("personName", () => {
  const kate = { firstName: "Katarzyna", lastName: "Wilson", preferredName: "Kate" };

  it("shows the preferred name in place of the first name", () => {
    expect(displayName(kate)).toBe("Kate Wilson");
    expect(givenName(kate)).toBe("Kate");
  });

  it("falls back to the first name when no preferred name is set", () => {
    expect(displayName({ firstName: "Tom", lastName: "Hart", preferredName: "  " })).toBe("Tom Hart");
    expect(displayName({ firstName: "Tom", lastName: "Hart" })).toBe("Tom Hart");
  });

  it("keeps the legal name for documents and payroll", () => {
    expect(legalName(kate)).toBe("Katarzyna Wilson");
  });

  it("is empty when there is no name at all", () => {
    expect(displayName({})).toBe("");
    expect(displayName({ lastName: "Hart" })).toBe("Hart");
  });
});

describe("initialsOf", () => {
  it.each([
    ["Kate Smith", "KS"],
    ["Anna Maria Smith", "AS"],
    ["Madonna", "MA"],
    ["ada@x.io", "AD"],
    ["  ", "?"],
    [null, "?"],
  ])("draws %s as %s", (name, initials) => expect(initialsOf(name)).toBe(initials));
});
