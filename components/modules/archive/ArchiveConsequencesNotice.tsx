"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { AssignmentRulesNotice } from "@/components/modules/settings/shared/AssignmentRulesNotice";
import { useDateFormatter } from "@/lib/date";
import type { PlannedMove } from "@/models/archive";

type Props = {
  automations?: string[];
  planned?: PlannedMove[];
  /** The day of a waiting change of the object itself, canceled with it: a leave policy's. */
  plannedChangeOn?: string | null;
  /** The impact is still being asked. */
  isLoading?: boolean;
  /** It could not be read: said, or silence would read as "nothing affected". */
  isError?: boolean;
};

/** The flows an archive pauses and the planned changes it cancels, by name. Says nothing when there are none. */
export const ArchiveConsequencesNotice: React.FC<Props> = ({ automations, planned, plannedChangeOn, isLoading, isError }) => {
  const t = useTranslations("common.archiveImpact");
  const formatDate = useDateFormatter();
  const day = (date: string) => formatDate(date, { style: "medium" });
  const moves = planned ?? [];
  const canceled = moves.length + (plannedChangeOn ? 1 : 0);

  if (isLoading) return <p className="m-0 text-body text-secondary">{t("checking")}</p>;
  if (isError) return <p className="m-0 text-body text-secondary">{t("unchecked")}</p>;
  if (!automations?.length && canceled === 0) return null;
  return (
    <div className="space-y-2 text-body text-secondary">
      <AssignmentRulesNotice automations={automations} />
      {canceled > 0 && (
        <div>
          <p className="m-0">{t("canceled", { count: canceled })}</p>
          <ul className="m-0 mt-1 max-h-48 list-disc space-y-1 overflow-y-auto pl-5">
            {plannedChangeOn && <li>{t("policyChange", { date: day(plannedChangeOn) })}</li>}
            {moves.map((move, index) => (
              <li key={`${move.kind}-${move.userId}-${move.date}-${index}`}>
                {t(`move.${move.kind}`, { name: move.personName, date: day(move.date) })}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
