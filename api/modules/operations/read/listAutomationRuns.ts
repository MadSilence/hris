import { hrisApiAutomationsService } from "@/api/modules/automations/services";
import type { AutomationRun, RunChip, RunCounts } from "@/models/automations";
import { cut, LIST_LIMIT, type Operation } from "../operation";

type Args = { automationId?: string; personId?: string; status?: RunChip };

const STATUSES = ["ALL", "FAILED", "WAITING", "SCHEDULED", "DONE", "NEXT_7_DAYS"] as const satisfies readonly RunChip[];

const COUNT_OF: Record<RunChip, keyof RunCounts> = {
  ALL: "all",
  FAILED: "failed",
  WAITING: "waiting",
  SCHEDULED: "scheduled",
  DONE: "done",
  NEXT_7_DAYS: "next7Days",
};

const item = (r: AutomationRun) => ({
  id: r.id,
  automationId: r.ruleId,
  flowLink: `/automations/${r.ruleId}`,
  automationName: r.ruleName,
  personId: r.person?.id ?? null,
  personName: r.person?.name ?? null,
  status: r.status,
  reason: r.reason,
  triggerDate: r.triggerDate,
  startedAt: r.createdAt,
  finishedAt: r.finishedAt,
  nextDate: r.nextDate,
  ranLate: r.ranLate,
});

/** The Activity list of flows: Java leaves out the runs about people outside the reader's scope and counts them. */
export const listAutomationRuns = {
  name: "list_automation_runs",
  description:
    "Lists runs of flows (automations), newest first — all of them, one flow's, or the runs about one person — " +
    "optionally only those with a status: FAILED, WAITING, SCHEDULED, DONE, or NEXT_7_DAYS for what runs in the coming " +
    "week. Each run has the flow's name, the person it is about, its status, the reason it failed or was skipped, and its " +
    "dates. Without personId the answer also counts runs by status, and how many runs are about people you may not see.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "unread",
  inputSchema: {
    type: "object",
    properties: {
      automationId: { type: "string", format: "uuid", description: "Only this flow's runs." },
      personId: { type: "string", format: "uuid", description: "Only the runs about this person; ignores status." },
      status: { type: "string", enum: STATUSES, description: "Only runs in this state; ALL by default." },
    },
    additionalProperties: false,
  },
  handler: async ({ automationId, personId, status = "ALL" }) => {
    if (personId) {
      const runs = await hrisApiAutomationsService.personRuns(personId, 0, LIST_LIMIT + 1);
      const mine = automationId ? runs.filter((r) => r.ruleId === automationId) : runs;
      return cut(mine.map(item));
    }
    // Without countsFollowSearch the counts are the whole company's even when one flow is asked for.
    const slice = await hrisApiAutomationsService.runs({
      automationId: automationId ?? null,
      chip: status,
      size: LIST_LIMIT,
      countsFollowSearch: true,
    });
    const total = Math.max(slice.counts[COUNT_OF[status]], slice.content.length + (slice.nextCursor ? 1 : 0));
    return {
      ...cut(slice.content.map(item), total),
      counts: slice.counts,
      notVisibleToYou: slice.outsideScope,
    };
  },
} satisfies Operation<Args>;
