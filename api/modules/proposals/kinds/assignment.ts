import { hrisApiAssignmentsService } from "@/api/modules/assignments/services/hrisAssignmentsService";
import type { AssignmentPreviewUser, AssignmentRequest } from "@/api/modules/assignments/dto";
import { hrisDepartmentsService } from "@/api/modules/departments/services";
import { jobsService } from "@/api/modules/jobs/services/jobsService";
import { legalEntityService } from "@/api/modules/legalEntity/services";
import { officeService } from "@/api/modules/office/services";
import { hrisTeamsService } from "@/api/modules/teams/services";
import { hrisPublicHolidayCalendarsService } from "@/api/modules/publicHolidays/calendars/services";
import { hrisTimeOffPoliciesService } from "@/api/modules/timeOff/timeOffPolicies/services";
import { displayName } from "@/models/user/personName";
import { phrase } from "@/models/proposals/proposalWords";
import type { ProposalKind } from "./proposalKind";

/** Roles are left out on purpose: granting access is not something a card is pressed for. */
export const ASSIGNMENT_TARGETS = [
  "team",
  "department",
  "office",
  "legal_entity",
  "job",
  "holiday_calendar",
  "time_off_policy",
] as const;

export type AssignmentTarget = (typeof ASSIGNMENT_TARGETS)[number];

export type AssignmentArgs = {
  target: AssignmentTarget;
  targetId: string;
  personIds: string[];
  effectiveFrom?: string;
};

const TARGETS: Record<AssignmentTarget, { basePath: string; noun: string; list: () => Promise<{ id: string; name: string }[]> }> = {
  team: { basePath: "/teams", noun: "team", list: () => hrisTeamsService.list() },
  department: { basePath: "/departments", noun: "department", list: () => hrisDepartmentsService.list() },
  office: { basePath: "/offices", noun: "office", list: () => officeService.getOffices() },
  legal_entity: { basePath: "/legal-entities", noun: "legal entity", list: () => legalEntityService.getLegalEntities() },
  job: { basePath: "/jobs", noun: "job", list: () => jobsService.listJobs() },
  holiday_calendar: {
    basePath: "/public-holiday-calendars",
    noun: "holiday calendar",
    list: () => hrisPublicHolidayCalendarsService.list(),
  },
  time_off_policy: { basePath: "/time-off/policies", noun: "time-off policy", list: () => hrisTimeOffPoliciesService.list() },
};

const requestOf = ({ personIds, effectiveFrom }: AssignmentArgs): AssignmentRequest => ({
  targetType: "USER",
  targetPayload: { userIds: personIds },
  effectiveFrom: effectiveFrom ?? null,
});

const nameOf = (u: AssignmentPreviewUser) => displayName(u) || u.email;

/** Hand-picked people put into one unit, policy or calendar, through the module's own assignment preview and apply. */
export const assignmentKind: ProposalKind<AssignmentArgs> = {
  operation: "propose_assignment",
  preview: async (args) => {
    const target = TARGETS[args.target];
    const [preview, all] = await Promise.all([
      hrisApiAssignmentsService.preview(target.basePath, args.targetId, requestOf(args)),
      target.list(),
    ]);
    const known = all.find((u) => u.id === args.targetId)?.name;
    const name = known ?? `the ${target.noun}`;
    const count = preview.toCreate.length;
    return {
      title: phrase("title.assignment", {
        count,
        name: count === 1 ? nameOf(preview.toCreate[0]) : "",
        hasTarget: known ? "yes" : "no",
        target: known ?? "",
        noun: args.target,
      }),
      changes: preview.toCreate.map((u) => ({ name: nameOf(u), from: "", to: known ?? phrase("value.noun", { noun: args.target }) })),
      ...(args.effectiveFrom ? { from: phrase("value.date", { date: { date: args.effectiveFrom } }) } : {}),
      warnings: preview.toSkip.map((u) => phrase("warning.skipped", { name: nameOf(u), reason: u.reason })),
      ...(count === 0 ? { blocked: `Nobody picked would be assigned to ${name}.` } : {}),
      fingerprint: JSON.stringify({
        create: preview.toCreate.map((u) => u.userId).sort(),
        skip: preview.toSkip.map((u) => `${u.userId}:${u.reason}`).sort(),
      }),
    };
  },
  apply: (args) => hrisApiAssignmentsService.apply(TARGETS[args.target].basePath, args.targetId, requestOf(args)),
};
