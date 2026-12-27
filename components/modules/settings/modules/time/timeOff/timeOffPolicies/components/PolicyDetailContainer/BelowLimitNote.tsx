"use client";

import type { FC } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Alert02Icon } from "@hugeicons/core-free-icons";
import type { TimeOffPolicyUnit } from "@/api/modules/timeOff/timeOffPolicies/dto";
import { Icon } from "@/components/desact/icon";
import { belowLimitHref } from "@/components/modules/calendar/lib/calendarUrlState";
import { useTimeOffPolicyBelowLimit } from "../../hooks/useTimeOffPolicyBelowLimit";
import { useLimitWords } from "../useLimitWords";

/** The requests waiting for approval that go lower than the policy lets a balance go; nothing when there are none. */
export const BelowLimitNote: FC<{ policyId: string; unit: TimeOffPolicyUnit }> = ({ policyId, unit }) => {
  const t = useTranslations("timeOff.belowLimit");
  const limitWords = useLimitWords();
  const { data } = useTimeOffPolicyBelowLimit(policyId);
  if (!data || data.limit === null || data.count === 0) return null;
  return (
    <p role="status" className="mt-3 inline-flex max-w-full items-center gap-2 rounded-control bg-status-pending-bg px-3 py-2 text-body text-secondary">
      <Icon icon={Alert02Icon} size="sm" className="shrink-0 text-status-pending-text" />
      {t("note", { count: data.count, limit: limitWords(data.limit, unit) })}
      {data.shown > 0 ? (
        // Over the row's own button, which covers the whole row.
        <Link href={belowLimitHref(policyId)} className="relative z-10 ml-2 shrink-0 text-accent-text no-underline outline-none hover:underline focus-visible:shadow-focus">
          {t("see", { count: data.shown })}
        </Link>
      ) : null}
    </p>
  );
};
