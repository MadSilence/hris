"use client";

import { useQueries } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { TimeOffPolicyApproverType } from "@/api/modules/timeOff/timeOffPolicyApprovalSettings/dto";
import { internalApiClient } from "@/components/clients/apiClient";
import { useDisplayLocale } from "@/lib/date";
import { listInSentence } from "@/lib/listInSentence";
import { displayName } from "@/models/user/personName";
import type { User } from "@/models/user/User";
import type { ApproverDraft, HowDraft } from "./approvalDraft";

/** People by id: an approval setting keeps ids only. */
export const usePeopleById = (ids: readonly string[]): Record<string, User | undefined> => {
  const unique = [...new Set(ids)];
  const found = useQueries({
    queries: unique.map((id) => ({
      queryKey: ["TIME_OFF_APPROVAL_PERSON", id],
      queryFn: () => internalApiClient.get<User>(`/users/${id}`),
    })),
  });
  return Object.fromEntries(unique.map((id, index) => [id, found[index]?.data]));
};

export const useApprovalWords = (people: Record<string, User | undefined>) => {
  const t = useTranslations("timeOff.approval");
  const locale = useDisplayLocale();
  const list = (names: string[], type: "conjunction" | "disjunction" = "conjunction") =>
    listInSentence(names, type, locale);
  const personName = (id: string) => {
    const person = people[id];
    return person ? displayName(person) || t("unnamed") : "…";
  };
  const approverName = ({ type, userId }: ApproverDraft) =>
    type === TimeOffPolicyApproverType.SpecificUser ? personName(userId ?? "") : t(`who.${type}`);
  /** One line for a rule: "Their manager, then Peter Brown". */
  const summary = (how: HowDraft): string => {
    if (!how.required) return t("auto");
    const names = how.approvers.map(approverName);
    if (names.length === 0) return t("nobodyYet");
    if (names.length === 1) return names[0];
    if (how.mode === "SEQUENTIAL") return t("oneThen", { first: names[0], rest: list(names.slice(1)) });
    return how.mode === "ALL" ? t("allOf", { names: list(names) }) : t("someOf", { count: how.count, names: list(names) });
  };
  return { list, personName, approverName, summary };
};
