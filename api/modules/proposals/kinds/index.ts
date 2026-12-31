import type { ProposalKind } from "./proposalKind";
import { automationDraft } from "./automationDraft";
import { assignmentKind } from "./assignment";
import { attendanceEntryKind } from "./attendanceEntry";
import { handOverKind } from "./handOver";
import { holidayWayKind } from "./holidayWay";
import { jobsKind } from "./jobs";
import { processStartKind } from "./processStart";
import { profileUpdateKind } from "./profileUpdate";
import { reportKind } from "./report";
import { roleAccessKind } from "./roleAccess";
import { roleChangeKind } from "./roleChange";
import { taskKind } from "./task";
import { taskChangeKind } from "./taskChange";
import { timeOffDecisionKind } from "./timeOffDecision";
import { timeOffRequestKind } from "./timeOffRequest";

export type { ProposalKind } from "./proposalKind";
export { ASSIGNMENT_TARGETS, assignmentKind } from "./assignment";
export { attendanceEntryKind } from "./attendanceEntry";
export { HAND_OVER_KINDS, handOverKind } from "./handOver";
export { HOLIDAY_WAYS, holidayWayKind } from "./holidayWay";
export { jobsKind } from "./jobs";
export { processStartKind } from "./processStart";
export { profileUpdateKind } from "./profileUpdate";
export { reportKind } from "./report";
export { roleAccessKind, type RoleAccessArgs } from "./roleAccess";
export { roleChangeKind } from "./roleChange";
export { taskKind } from "./task";
export { taskChangeKind } from "./taskChange";
export { timeOffDecisionKind } from "./timeOffDecision";
export { timeOffRequestKind } from "./timeOffRequest";

/** Every kind, by its operation. A proposal whose kind is not here cannot be applied from noddo. */
export const PROPOSAL_KINDS: readonly ProposalKind[] = [
  automationDraft,
  timeOffRequestKind,
  timeOffDecisionKind,
  profileUpdateKind,
  assignmentKind,
  holidayWayKind,
  roleChangeKind,
  roleAccessKind,
  jobsKind,
  handOverKind,
  attendanceEntryKind,
  reportKind,
  taskKind,
  taskChangeKind,
  processStartKind,
] as unknown as readonly ProposalKind[];

export const kindOf = (operation: string): ProposalKind | undefined => PROPOSAL_KINDS.find((k) => k.operation === operation);
