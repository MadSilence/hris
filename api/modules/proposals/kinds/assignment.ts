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

const SKIPPED: Record<string, string> = {
  DUPLICATE: "already has it",
  USER_ARCHIVED: "has left",
  USER_NOT_FOUND: "was not found",
  DOMAIN_ERROR: "cannot take it",
  INVALID_TARGET: "cannot take it",
  HAND_OVERRIDE: "keeps a value set by hand",
  RULE_CONFLICT: "gets this field from a live rule",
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
    const name = all.find((u) => u.id === args.targetId)?.name ?? `the ${target.noun}`;
    const count = preview.toCreate.length;
    return {
      title: `Assign ${count === 1 ? nameOf(preview.toCreate[0]) : `${count} people`} to ${name}`,
      changes: preview.toCreate.map((u) => ({ name: nameOf(u), from: "", to: name })),
      ...(args.effectiveFrom ? { from: args.effectiveFrom } : {}),
      warnings: preview.toSkip.map((u) => `${nameOf(u)} is skipped: ${SKIPPED[u.reason] ?? u.reason}.`),
      ...(count === 0 ? { blocked: `Nobody picked would be assigned to ${name}.` } : {}),
      fingerprint: JSON.stringify({
        create: preview.toCreate.map((u) => u.userId).sort(),
        skip: preview.toSkip.map((u) => `${u.userId}:${u.reason}`).sort(),
      }),
    };
  },
  apply: (args) => hrisApiAssignmentsService.apply(TARGETS[args.target].basePath, args.targetId, requestOf(args)),
};
