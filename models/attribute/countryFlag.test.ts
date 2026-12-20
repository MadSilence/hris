import { AttributeType } from "./AttributeType";
import { countryCodeOf, getCatalogOptions } from "./managedCatalogs";

describe("countryCodeOf", () => {
  it("finds the code of a stored country, which is kept by its English name", () => {
    expect(countryCodeOf("Germany")).toBe("DE");
    expect(countryCodeOf("Lithuania")).toBe("LT");
  });

  it("finds one for every country a person can pick", () => {
    expect(getCatalogOptions(AttributeType.COUNTRY).filter((o) => !countryCodeOf(o.value))).toEqual([]);
  });

  it("has none for a name outside the catalogue", () => {
    expect(countryCodeOf("Atlantis")).toBeNull();
  });
});
