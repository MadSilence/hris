import { formatBytes } from "./formatBytes";
import { formatPercent } from "./formatPercent";

it("writes a file's size with the page's decimal sign", () => {
  expect(formatBytes(1536, "en")).toBe("1.5 KB");
  expect(formatBytes(1536, "de")).toBe("1,5 KB");
  expect(formatBytes(900, "de")).toBe("900 B");
  expect(formatBytes(12 * 1024 * 1024, "en")).toBe("12 MB");
  expect(formatBytes(0)).toBe("0 B");
});

it("writes a percentage as the page's language does", () => {
  expect(formatPercent(42, "en")).toBe("42%");
  expect(formatPercent(42, "de")).toBe("42\u00a0%");
});
