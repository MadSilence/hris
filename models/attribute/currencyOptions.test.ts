import { AttributeType } from "@/models/attribute/AttributeType";
import { getCatalogOptions, setAllowedCurrencies } from "@/models/attribute/managedCatalogs";

// SALARY_DESIGN.md § 3.6, SA8: the currency options are the backend's one list, and RUB is never one of them.
describe("currency options", () => {
  const codes = () => getCatalogOptions(AttributeType.CURRENCY, "en").map((o) => o.value);

  it("never offers RUB or a code that is not money, even before the backend's list arrives", () => {
    const before = codes();
    expect(before).toContain("EUR");
    expect(before).not.toContain("RUB");
    expect(before).not.toContain("XAU");
    expect(before).not.toContain("XXX");
  });

  it("offers exactly the served list once it is here, in code order", () => {
    setAllowedCurrencies(["USD", "EUR", "MDL", "RUB"]);
    expect(codes()).toEqual(["EUR", "MDL", "USD"]);
    expect(getCatalogOptions(AttributeType.CURRENCY, "ru").map((o) => o.value)).toEqual(["EUR", "MDL", "USD"]);
  });
});
