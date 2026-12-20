import { AttributeType } from "@/models/attribute/AttributeType";
import { catalogLabel, getCatalogOptions } from "@/models/attribute/managedCatalogs";

// A country is stored as its English name and read in the reader's language.
describe("catalogLabel", () => {
  it("names a stored country in the reader's language", () => {
    expect(catalogLabel(AttributeType.COUNTRY, "Germany", "fr")).toBe("Allemagne");
    expect(catalogLabel(AttributeType.COUNTRY, "Germany", "en")).toBe("Germany");
  });

  it("names a stored language in the reader's language", () => {
    expect(catalogLabel(AttributeType.LANGUAGE, "German", "fr")).toBe("allemand");
  });

  it("shows a value that is no country as it was typed", () => {
    expect(catalogLabel(AttributeType.COUNTRY, "Atlantis", "fr")).toBe("Atlantis");
  });

  it("leaves other types alone", () => {
    expect(catalogLabel(AttributeType.TEXT, "Germany", "fr")).toBe("Germany");
  });
});

describe("the language list", () => {
  it("offers no bare code where the browser has no name for a language", () => {
    const real = Intl.DisplayNames.prototype.of;
    const of = jest.spyOn(Intl.DisplayNames.prototype, "of").mockImplementation(function (this: Intl.DisplayNames, code) {
      return code === "aa" ? code : real.call(this, code);
    });
    const values = getCatalogOptions(AttributeType.LANGUAGE, "it").map((o) => o.value);
    of.mockRestore();
    expect(values).toContain("German");
    expect(values).not.toContain("aa");
  });
});
