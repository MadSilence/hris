import { hrisApiReviewsService } from "@/api/modules/reviews/services";
import { REVIEW_KINDS, type AssignmentRow, type CycleOverview, type CycleSummary, type PersonRow } from "@/models/reviews";
import { cut, type Operation } from "../operation";

type Args = { cycleId?: string };

const summary = (c: CycleSummary) => ({
  cycleId: c.id,
  name: c.name,
  status: c.status,
  people: c.participants,
  reviews: c.assignments,
  submitted: c.submitted,
  late: c.overdue,
  nextDueOn: c.nextDueOn,
  link: `/reviews/cycles/${c.id}`,
});

const counted = (rows: AssignmentRow[]) => rows.filter((a) => a.status === "OPEN" || a.status === "SUBMITTED");
const count = (rows: AssignmentRow[], status: AssignmentRow["status"]) => rows.filter((a) => a.status === status).length;

const byKind = ({ cycle, assignments }: CycleOverview) =>
  REVIEW_KINDS.flatMap((kind) => {
    const settings = cycle.kinds.find((k) => k.kind === kind);
    if (!settings) return [];
    const rows = assignments.filter((a) => a.kind === kind);
    return [{
      kind,
      reviews: counted(rows).length,
      submitted: count(rows, "SUBMITTED"),
      late: rows.filter((a) => a.overdue).length,
      declined: count(rows, "DECLINED"),
      waitingForApproval: count(rows, "NOMINATED"),
      opensOn: settings.opensOn,
      opened: settings.opened,
      dueOn: settings.dueOn,
    }];
  });

const stages = (people: PersonRow[]) =>
  Object.fromEntries(
    (["COLLECTING", "AWAITING_APPROVAL", "SHARED", "ACKNOWLEDGED"] as const).map((s) => [s, people.filter((p) => p.status === s).length]),
  );

/**
 * How a review cycle goes: counts, stages and who is late. Picked field by field, so no rating, answer or comment the
 * overview may carry reaches the model.
 */
export const getReviewCycleStatus: Operation<Args> = {
  name: "get_review_cycle_status",
  description:
    "Says how a performance review cycle is going: how many reviews are in out of all, by kind (SELF, MANAGER, PEER, UPWARD), how many people are at each stage, and who is late with which review. Without cycleId, lists the cycles with their counts. It never holds an answer, a rating or a comment.",
  kind: "read",
  doors: ["panel"],
  health: "none",
  inputSchema: {
    type: "object",
    properties: { cycleId: { type: "string", format: "uuid" } },
    additionalProperties: false,
  },
  handler: async ({ cycleId }) => {
    if (!cycleId) return cut((await hrisApiReviewsService.listCycles()).map(summary));
    const overview = await hrisApiReviewsService.overview(cycleId);
    const { cycle, people, assignments } = overview;
    const subjects = new Map(people.map((p) => [p.participantId, p.subject.name]));
    const anonymous = new Set(cycle.kinds.filter((k) => k.anonymous || k.kind === "UPWARD").map((k) => k.kind));
    const late = assignments
      .filter((a) => a.overdue)
      .sort((a, b) => (a.dueOn ?? "").localeCompare(b.dueOn ?? ""));
    const all = counted(assignments);
    return {
      cycleId: cycle.id,
      name: cycle.name,
      status: cycle.status,
      people: people.filter((p) => p.status !== "REMOVED").length,
      reviews: all.length,
      submitted: count(all, "SUBMITTED"),
      byKind: byKind(overview),
      stages: stages(people),
      late: cut(
        late.map((a) => ({
          reviewer: a.reviewer.name,
          kind: a.kind,
          // Who reviews whom stays unsaid where the review is promised to be anonymous.
          ...(anonymous.has(a.kind) ? {} : { about: subjects.get(a.participantId) ?? null }),
          dueOn: a.dueOn,
        })),
      ),
      link: `/reviews/cycles/${cycle.id}`,
    };
  },
};
