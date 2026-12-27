"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { ERASED } from "@/components/modules/settings/modules/logs/utils/erasedValue";
import { isoToDate, useShortDates } from "@/lib/date";
import type { ActivityLogChange } from "@/models/activityLog";

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const erased = ({ before, after }: ActivityLogChange) => before === ERASED || after === ERASED;

/**
 * What a line says changed, a row a field, in the backend's words. A value missing on one side is a real answer
 * (added, or cleared) and reads as an em dash. The fields whose values went with their person share one row.
 */
export const ChangesDiff: React.FC<{ changes: ActivityLogChange[] }> = ({ changes }) => {
  const t = useTranslations("settings.logs.detail");
  const shortDates = useShortDates();
  const removed = changes.filter(erased);
  const said = (value: string | null) =>
    value === null || value === "" ? "—" : DAY.test(value) ? shortDates.date(isoToDate(value)) : value;

  return (
    <ul className="m-0 flex list-none flex-col gap-1 p-0 text-body text-primary [overflow-wrap:anywhere]">
      {changes.filter((change) => !erased(change)).map((change, index) => (
        <li key={`${change.field}-${index}`}>
          <span className="font-medium">{change.field}</span>
          {" · "}
          {said(change.before)}
          <Icon icon={ArrowRight02Icon} size="sm" className="mx-1.5 inline-block align-[-0.2em] text-tertiary" />
          <span className="sr-only">{` ${t("became")} `}</span>
          {said(change.after)}
        </li>
      ))}
      {removed.length > 0 && (
        <li>
          <span className="font-medium">{removed.map(({ field }) => field).join(", ")}</span>
          {" · "}
          <span className="text-tertiary">{t("erasedValue")}</span>
        </li>
      )}
    </ul>
  );
};
