/**
 * @jest-environment node
 */
import { buildUsageReport, costOf, formatUsageReport } from "./usageReport";

const u = (inputTokens: number, outputTokens: number, cacheReadTokens = 0, cacheWriteTokens = 0) => ({
  inputTokens,
  outputTokens,
  cacheReadTokens,
  cacheWriteTokens,
});

describe("the eval's usage report", () => {
  it("prices every kind of token", () => {
    // 1M of each on Sonnet: 2 + 10 + 0.10 + 2.50
    expect(costOf("claude-sonnet-5-5", u(1e6, 1e6, 1e6, 1e6))).toBeCloseTo(14.6, 6);
  });

  it("sums per case and per model, and says so when a model has no price", () => {
    const report = buildUsageReport([
      { name: "a", kind: "question", question: "q", answer: "Twelve days.", calls: [{ model: "claude-sonnet-5-5", usage: u(1000, 100) }, { model: "claude-haiku-5-5", usage: u(1000, 100) }] },
      { name: "b", kind: "question", question: "q", answer: "", calls: [{ model: "claude-sonnet-5-5", usage: null }] },
    ]);
    expect(report.cases[0].dollars).toBeCloseTo(0.003 + 0.00015, 9);
    expect(report.cases[1].dollars).toBe(0);
    expect(report.byModel.find((m) => m.model === "claude-sonnet-5-5")?.calls).toBe(2);
    expect(report.perCaseDollars).toBeCloseTo(0.003150 / 2, 9);

    const unpriced = buildUsageReport([{ name: "c", kind: "question", question: "q", answer: "", calls: [{ model: "other", usage: u(1, 1) }] }]);
    expect(unpriced.totalDollars).toBeNull();
    expect(formatUsageReport(unpriced)).toContain("no price");
    expect(formatUsageReport(report)).toContain("Twelve days.");
  });
});
