"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ERASED } from "@/components/modules/settings/modules/logs/utils/erasedValue";
import { isoToDate, useShortDates } from "@/lib/date";
import type { ActivityLogChange } from "@/models/activityLog";
import { DiffBox, DiffRow, OldAndNew } from "./DiffRows";

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const erased = ({ before, after }: ActivityLogChange) => before === ERASED || after === ERASED;

/**
 * What a line says changed, in the backend's words. An added value stands alone and a cleared one reads "Empty". The
 * fields whose values went with their person share one row.
 */
export const ChangesDiff: React.FC<{ changes: ActivityLogChange[] }> = ({ changes }) => {
  const t = useTranslations("settings.logs.detail");
  const shortDates = useShortDates();
  const removed = changes.filter(erased);
  const said = (value: string | null): string | null =>
    value === null || value === "" ? null : DAY.test(value) ? shortDates.date(isoToDate(value)) : value;

  return (
    <DiffBox>
      {changes.filter((change) => !erased(change)).map((change, index) => (
        <DiffRow key={`${change.field}-${index}`} label={change.field}>
          <OldAndNew
            before={said(change.before)}
            after={said(change.after) ?? <span className="font-normal text-tertiary">{t("empty")}</span>}
          />
        </DiffRow>
      ))}
      {removed.length > 0 && (
        <DiffRow label={removed.map(({ field }) => field).join(", ")}>
          <span className="text-tertiary">{t("erasedValue")}</span>
        </DiffRow>
      )}
    </DiffBox>
  );
};
