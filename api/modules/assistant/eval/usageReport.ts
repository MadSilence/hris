import type { ModelUsage } from "../turns";

/** List prices in US dollars per million tokens. Java bills by its own configured copy; this one only estimates. */
const PRICES: Record<string, { input: number; output: number; cacheRead: number; cacheWrite: number }> = {
  "claude-sonnet-5-5": { input: 2.0, output: 10.0, cacheRead: 0.1, cacheWrite: 2.5 },
  "claude-opus-5-6": { input: 4.0, output: 20.0, cacheRead: 0.2, cacheWrite: 5.0 },
  "claude-opus-5-5": { input: 4.0, output: 20.0, cacheRead: 0.2, cacheWrite: 5.0 },
  "claude-haiku-5-5": { input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125 },
};

/** `answer` is what the person would have read, kept so two models can be compared by eye. */
export type CaseUsage = { name: string; kind: string; question: string; answer: string; calls: { model: string; usage: ModelUsage | null }[] };

export const costOf = (model: string, u: ModelUsage): number | null => {
  const p = PRICES[model];
  if (!p) return null;
  return (u.inputTokens * p.input + u.outputTokens * p.output + u.cacheReadTokens * p.cacheRead + u.cacheWriteTokens * p.cacheWrite) / 1e6;
};

const ZERO: ModelUsage = { inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 };
const add = (a: ModelUsage, b: ModelUsage): ModelUsage => ({
  inputTokens: a.inputTokens + b.inputTokens,
  outputTokens: a.outputTokens + b.outputTokens,
  cacheReadTokens: a.cacheReadTokens + b.cacheReadTokens,
  cacheWriteTokens: a.cacheWriteTokens + b.cacheWriteTokens,
});

export type UsageReport = {
  cases: { name: string; kind: string; question: string; answer: string; calls: number; usage: ModelUsage; dollars: number | null }[];
  byModel: { model: string; calls: number; usage: ModelUsage; dollars: number | null }[];
  totalDollars: number | null;
  perCaseDollars: number | null;
};

/** A call that never settled (refused by the provider) has no usage and costs nothing here. */
export const buildUsageReport = (cases: readonly CaseUsage[]): UsageReport => {
  const models = new Map<string, { calls: number; usage: ModelUsage; dollars: number | null }>();
  const rows = cases.map((c) => {
    let usage = ZERO;
    let dollars: number | null = 0;
    for (const call of c.calls) {
      const u = call.usage ?? ZERO;
      const d = costOf(call.model, u);
      usage = add(usage, u);
      dollars = dollars === null || d === null ? null : dollars + d;
      const m = models.get(call.model) ?? { calls: 0, usage: ZERO, dollars: 0 };
      models.set(call.model, { calls: m.calls + 1, usage: add(m.usage, u), dollars: m.dollars === null || d === null ? null : m.dollars + d });
    }
    return { name: c.name, kind: c.kind, question: c.question, answer: c.answer, calls: c.calls.length, usage, dollars };
  });
  const byModel = [...models].map(([model, m]) => ({ model, ...m }));
  const totalDollars = byModel.reduce<number | null>((sum, m) => (sum === null || m.dollars === null ? null : sum + m.dollars), 0);
  return { cases: rows, byModel, totalDollars, perCaseDollars: totalDollars === null || !rows.length ? null : totalDollars / rows.length };
};

const usd = (d: number | null) => (d === null ? "no price" : `$${d.toFixed(4)}`);

export const formatUsageReport = (r: UsageReport): string => {
  const line = (cells: (string | number)[]) => `| ${cells.join(" | ")} |`;
  const head = ["", "calls", "input", "cache read", "cache write", "output", "cost"];
  const sep = line(head.map(() => "---"));
  const cells = (u: ModelUsage) => [u.inputTokens, u.cacheReadTokens, u.cacheWriteTokens, u.outputTokens];
  return [
    line(["case", ...head.slice(1)]),
    sep,
    ...r.cases.map((c) => line([`${c.kind}: ${c.name}`, c.calls, ...cells(c.usage), usd(c.dollars)])),
    "",
    line(["model", ...head.slice(1)]),
    sep,
    ...r.byModel.map((m) => line([m.model, m.calls, ...cells(m.usage), usd(m.dollars)])),
    "",
    `Total ${usd(r.totalDollars)} for ${r.cases.length} cases, ${usd(r.perCaseDollars)} a case.`,
    // The seeded cases' answers stand in the report beside their grades.
    ...r.cases.filter((c) => c.kind !== "judge" && c.kind !== "seeded").flatMap((c) => ["", `### ${c.kind}: ${c.name}`, `> ${c.question}`, "", c.answer.trim() || "(no text)"]),
  ].join("\n");
};
