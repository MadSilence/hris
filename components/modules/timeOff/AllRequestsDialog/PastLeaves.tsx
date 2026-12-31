"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import type { PastLeaveDTO } from "@/api/modules/timeOff/timeOffRequests/dto";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { ErrorState } from "@/components/feedback/ErrorState";
import { spanOf, useLeaveSpanText } from "@/components/modules/timeOff/lib/leaveSpanText";
import { lengthOf } from "@/components/modules/timeOff/lib/leaveWords";

export const usePastLeaves = (userId: string) => {
  const { internalApiClient } = useAppDataContext();
  return useQuery<PastLeaveDTO[]>({
    queryKey: ["PAST_LEAVES", userId],
    queryFn: () => internalApiClient.get<PastLeaveDTO[]>(`/users/${userId}/past-leaves`),
  });
};

/** Leave brought from the company's old tool, under the requests: read only, counted by nothing. */
export const PastLeaves: React.FC<{ leaves: ReturnType<typeof usePastLeaves> }> = ({ leaves }) => {
  const t = useTranslations("leave");
  const spanText = useLeaveSpanText();
  if (leaves.error) return <ErrorState error={leaves.error} compact onRetry={() => void leaves.refetch()} />;
  if (!leaves.data?.length) return null;
  return (
    <section aria-label={t("all.beforeNoddo")}>
      <p className="flex items-center gap-2.5 pt-4 pb-1">
        <span className="text-hint font-medium text-tertiary">{t("all.beforeNoddo")}</span>
        <span className="text-label font-normal text-tertiary">{t("all.beforeNoddoAbout")}</span>
      </p>
      {leaves.data.map((leave) => (
        <div
          key={leave.id}
          className="grid h-12 grid-cols-[minmax(0,200px)_minmax(0,140px)_120px] items-center gap-3 border-b border-divider px-1 text-body"
        >
          <span className="truncate font-medium text-primary">
            {spanText(spanOf(leave))}
          </span>
          <span className="truncate text-secondary">{leave.kind}</span>
          <span className="text-secondary tabular-nums">{leave.days === null ? null : lengthOf(t, leave.days, "days")}</span>
        </div>
      ))}
    </section>
  );
};
