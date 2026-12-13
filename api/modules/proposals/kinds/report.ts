import { hrisApiReportsService } from "@/api/modules/reports/services";
import type { ReportMeasureValue, ReportResult } from "@/api/modules/reports/dto";
import { reportDefinitionOf, type ReportArgs } from "@/api/modules/operations/read/runReport";
import { phrase } from "@/models/proposals/proposalWords";
import type { ProposalChange } from "../dto";
import type { ProposalKind } from "./proposalKind";

export type ReportProposalArgs = ReportArgs & { name: string; description?: string };

/** How many result rows the card shows as a taste of what is saved. */
const SAMPLE_ROWS = 3;

const valueText = (value: ReportMeasureValue | undefined): string => {
  if (value === null || value === undefined) return "";
  if (Array.isArray(value)) return value.map((v) => `${v.amount} ${v.currency}`).join(", ");
  return String(value);
};

const sample = (result: ReportResult): ProposalChange[] => {
  const measures = result.columns.filter((c) => c.kind === "MEASURE");
  return result.rows.slice(0, SAMPLE_ROWS).map((row) => ({
    name: row.dimensions?.map((d) => d.label ?? d.value ?? "").join(" · ") || phrase("row.all"),
    from: "",
    // A suppressed value is a dash, not a word: the row is data joined into one line.
    to: measures.map((m) => `${m.label}: ${row.suppressed?.includes(m.key) ? "—" : valueText(row.values?.[m.key])}`).join("; "),
  }));
};

/** A report definition saved under a name, through the reports' own create. */
export const reportKind: ProposalKind<ReportProposalArgs> = {
  operation: "propose_report",
  preview: async (args) => {
    const built = reportDefinitionOf(args);
    if ("problem" in built) {
      return { title: phrase("title.report", { name: args.name }), changes: [], blocked: built.problem, fingerprint: "" };
    }
    const result = await hrisApiReportsService.run({ ...built.definition, limit: SAMPLE_ROWS });
    return {
      title: phrase("title.report", { name: args.name }),
      changes: [{ name: phrase("row.name"), from: "", to: args.name }, ...sample(result)],
      warnings: result.narrowedBy?.length ? [phrase("warning.narrowed")] : [],
      // Saving keeps the definition, not today's numbers: only what is saved decides whether the card still holds.
      fingerprint: JSON.stringify({ name: args.name, definition: built.definition }),
    };
  },
  // A report is drafted in the chat and saved in the editor: the card opens it there, unsaved.
  edit: async (args) => {
    const built = reportDefinitionOf(args);
    return "problem" in built ? null : { kind: "report", name: args.name, definition: built.definition };
  },
  apply: async (args) => {
    const built = reportDefinitionOf(args);
    if ("problem" in built) throw new Error(built.problem);
    return hrisApiReportsService.create({ name: args.name, description: args.description ?? null, definition: built.definition });
  },
};
