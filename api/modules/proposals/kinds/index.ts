import type { ProposalKind } from "./proposalKind";
import { automationDraft } from "./automationDraft";
import { assignmentKind } from "./assignment";
import { attendanceEntryKind } from "./attendanceEntry";
import { profileUpdateKind } from "./profileUpdate";
import { reportKind } from "./report";
import { taskKind } from "./task";
import { timeOffDecisionKind } from "./timeOffDecision";
import { timeOffRequestKind } from "./timeOffRequest";

export type { ProposalKind } from "./proposalKind";
export { ASSIGNMENT_TARGETS, assignmentKind } from "./assignment";
export { attendanceEntryKind } from "./attendanceEntry";
export { profileUpdateKind } from "./profileUpdate";
export { reportKind } from "./report";
export { taskKind } from "./task";
export { timeOffDecisionKind } from "./timeOffDecision";
export { timeOffRequestKind } from "./timeOffRequest";

/** Every kind, by its operation. A proposal whose kind is not here cannot be applied from noddo. */
export const PROPOSAL_KINDS: readonly ProposalKind[] = [
  automationDraft,
  timeOffRequestKind,
  timeOffDecisionKind,
  profileUpdateKind,
  assignmentKind,
  attendanceEntryKind,
  reportKind,
  taskKind,
] as unknown as readonly ProposalKind[];

export const kindOf = (operation: string): ProposalKind | undefined => PROPOSAL_KINDS.find((k) => k.operation === operation);
