import type { TerminatePayload } from "@/api/modules/users/clients/hrisApiUsersClient";
import type { User } from "@/models/user/User";
import type { LeavingType } from "@/models/user/Employment";
import { LEAVING_TYPES } from "@/models/user/Employment";
import { toReassignment, type HandoverChoices } from "../HandoverRow";

/** How an employment ends, as the window and the end block edit it. Only the last day is needed. */
export type EndValues = {
  lastDay: string;
  noticeGivenOn: string;
  type: LeavingType | null;
  canBeRehired: boolean | null;
  reason: string;
};

export const EMPTY_END: EndValues = { lastDay: "", noticeGivenOn: "", type: null, canBeRehired: null, reason: "" };

/** The ending on record, for the end block. */
export const endValuesOf = (user: User): EndValues => ({
  lastDay: user.terminationDate?.slice(0, 10) ?? "",
  noticeGivenOn: user.noticeGivenOn?.slice(0, 10) ?? "",
  type: (LEAVING_TYPES as readonly string[]).includes(user.terminationReason ?? "") ? (user.terminationReason as LeavingType) : null,
  canBeRehired: user.rehireEligible ?? null,
  reason: user.terminationNote ?? "",
});

export const changedEndFields = (before: EndValues, after: EndValues): (keyof EndValues)[] =>
  (Object.keys(before) as (keyof EndValues)[]).filter((key) =>
    key === "reason" ? before.reason.trim() !== after.reason.trim() : before[key] !== after[key]);

/** The ending as the API takes it; without choices the work goes to the manager of the last day. */
export const toTerminatePayload = (values: EndValues, handover?: HandoverChoices | null): TerminatePayload => ({
  lastWorkingDay: values.lastDay,
  noticeGivenOn: values.noticeGivenOn || null,
  type: values.type,
  canBeRehired: values.canBeRehired,
  reason: values.reason.trim() || null,
  reassign: handover ? toReassignment(handover) : null,
});
