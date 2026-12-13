import { formatAttributeNumber } from "./formatAttributeNumber";

describe("formatAttributeNumber", () => {
  it("keeps the declared decimals", () => {
    expect(formatAttributeNumber(1200.5, 2, "en-GB")).toBe("1,200.50");
  });

  it("writes in the reader's language", () => {
    expect(formatAttributeNumber(1200.5, 2, "ru-RU")).toMatch(/^1\s200,50$/);
  });

  it("without declared decimals writes the number as it is", () => {
    expect(formatAttributeNumber(7.25, null, "en-GB")).toBe("7.25");
  });
});
