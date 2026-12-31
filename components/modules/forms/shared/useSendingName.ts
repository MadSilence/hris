import { useCallback } from "react";
import { useTranslations } from "next-intl";
import type { SendingRow } from "@/models/forms";
import { isoToDate, momentDay, useDisplayLocale } from "@/lib/date";
import { useFormTitle } from "./useFormTitle";

/** "Team pulse · December" when the same form went out more than once, else the form's own name. */
export function useSendingName(): (row: Pick<SendingRow, "name" | "repeated" | "sentAt">) => string {
  const t = useTranslations("forms");
  const locale = useDisplayLocale();
  const titleOf = useFormTitle();
  return useCallback(
    (row) => {
      const name = titleOf(row.name);
      if (!row.repeated) return name;
      const month = new Intl.DateTimeFormat(locale, { month: "long" }).format(isoToDate(momentDay(row.sentAt)));
      return t("sendingName", { name, month });
    },
    [t, locale, titleOf],
  );
}
