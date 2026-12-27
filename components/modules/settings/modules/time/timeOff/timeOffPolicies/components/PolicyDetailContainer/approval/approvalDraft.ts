import type { TimeOffPolicyApprovalSettings } from "@/models/timeOff";
import {
  TimeOffPolicyApproverType,
  type TimeOffApprovalMode,
  type UpdateTimeOffApprovalRuleRequest,
  type UpdateTimeOffPolicyApprovalSettingsRequest,
} from "@/api/modules/timeOff/timeOffPolicyApprovalSettings/dto";
import type { FilterDTO } from "@/models/user/fields";
import { changedFields, putListOver, putOver } from "@/lib/changedFields";
import { emptySegment, type Segment } from "@/models/segment/Segment";

/** `key` names a line while it is edited: a new one has no id. */
export type ApproverDraft = { key: string; type: TimeOffPolicyApproverType; userId: string | null };

/** How a request is approved, for everyone or for one rule's people. */
export type HowDraft = {
  required: boolean;
  mode: TimeOffApprovalMode;
  /** How many have to say yes in "Some of them". */
  count: number;
  approvers: ApproverDraft[];
};

export type RuleDraft = {
  key: string;
  id: string | null;
  name: string;
  who: "MATCH" | "PICK";
  people: string[];
  conditions: Segment;
  how: HowDraft;
};

export type ApprovalDraft = { how: HowDraft; rules: RuleDraft[] };

type StoredHow = Pick<TimeOffPolicyApprovalSettings, "approvalRequired" | "approvalMode" | "requiredApprovalsCount" | "approvers">;

const howOf = (stored: StoredHow): HowDraft => ({
  required: stored.approvalRequired,
  mode: stored.approvalMode ?? "SEQUENTIAL",
  count: stored.requiredApprovalsCount ?? 1,
  approvers: [...stored.approvers]
    .sort((a, b) => a.approvalOrder - b.approvalOrder)
    .map((one) => ({ key: one.id, type: one.approverType, userId: one.approverUserId })),
});

export const newHow = (): HowDraft => ({
  required: true,
  mode: "SEQUENTIAL",
  count: 1,
  approvers: [{ key: "manager", type: TimeOffPolicyApproverType.Manager, userId: null }],
});

export const draftOf = (settings: TimeOffPolicyApprovalSettings): ApprovalDraft => ({
  // Never set up: an administrator decides, which reads as "someone approves" with nobody named yet.
  how: settings.configured ? howOf(settings) : { ...newHow(), approvers: [] },
  rules: (settings.rules ?? []).map((rule) => ({
    key: rule.id,
    id: rule.id,
    name: rule.name,
    who: rule.people ? "PICK" : "MATCH",
    people: rule.people ?? [],
    conditions: rule.conditions ?? emptySegment(),
    how: howOf(rule),
  })),
});

/** What was changed here, over what somebody else saved meanwhile. */
export const moveOnto = (theirs: ApprovalDraft, from: ApprovalDraft, mine: ApprovalDraft): ApprovalDraft => ({
  how: putOver(theirs.how, from.how, mine.how),
  rules: putListOver(theirs.rules, from.rules, mine.rules, (rule) => rule.key),
});

/** How many things differ: each part of how everyone is approved, and each rule once. */
export const changeCount = (draft: ApprovalDraft, stored: ApprovalDraft): number => {
  const rules = ({ rules: all }: ApprovalDraft) => Object.fromEntries(all.map((rule) => [rule.key, rule]));
  return changedFields(stored.how, draft.how).length + changedFields(rules(stored), rules(draft)).length;
};

/** What is missing before it can be saved, as a key of `timeOff.approval.problems`. */
export type HowProblem = "noOne" | "count";
export const problemOf = (how: HowDraft): HowProblem | null => {
  if (!how.required) return null;
  if (how.approvers.length === 0) return "noOne";
  return how.approvers.length > 1 && how.mode === "N_OF_M" && (how.count < 1 || how.count > how.approvers.length) ? "count" : null;
};

const howRequest = (how: HowDraft) => {
  // With one approver the ways to decide are the same one.
  const mode = how.approvers.length > 1 ? how.mode : ("SEQUENTIAL" as const);
  return {
    approvalRequired: how.required,
    approvalMode: mode,
    requiredApprovalsCount: mode === "N_OF_M" ? how.count : null,
    approvers: how.required
      ? how.approvers.map((one, index) => ({ approverType: one.type, approverUserId: one.userId, approvalOrder: index + 1 }))
      : [],
  };
};

export const requestOf = (draft: ApprovalDraft): UpdateTimeOffPolicyApprovalSettingsRequest => ({
  ...howRequest(draft.how),
  rules: draft.rules.map((rule): UpdateTimeOffApprovalRuleRequest => ({
    id: rule.id,
    name: rule.name.trim(),
    people: rule.who === "PICK" ? rule.people : null,
    conditions: rule.who === "MATCH" ? rule.conditions : null,
    ...howRequest(rule.how),
  })),
});

export const withFilters = (conditions: Segment, filters: FilterDTO[]): Segment => ({ ...conditions, filters });
