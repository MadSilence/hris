"use client";

import { useTranslations } from "next-intl";
import { HourglassIcon, IdCardIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { useFieldNames } from "@/components/modules/profileChanges";
import { useShortDates } from "@/lib/date";
import type { AskedDetail } from "@/models/profileChanges";

/** On top of one's own record: what somebody asked to be filled in, until all of it is. */
export function AskedBox({ fields, dueDate, onFillIn }: { fields: AskedDetail[]; dueDate: string | null; onFillIn: () => void }) {
  const t = useTranslations("profileChanges");
  const dates = useShortDates();
  const { list } = useFieldNames();
  return (
    <section aria-labelledby="asked-details" className="mb-6 flex items-center gap-4 rounded-card border border-accent-muted bg-accent-subtle px-4 py-3.5">
      <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-control bg-card text-accent-text">
        <Icon icon={IdCardIcon} size="md" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3">
          <h2 id="asked-details" className="text-record font-semibold text-primary">{t("fillIn.title")}</h2>
          {dueDate && (
            <span className="flex items-center gap-1.5 text-hint font-medium text-status-pending-text">
              <Icon icon={HourglassIcon} className="size-3.5 text-status-pending-fill" />
              {t("fillIn.due", { date: dates.date(dueDate, { hideYear: true }) })}
            </span>
          )}
        </div>
        <p className="mt-1 text-label text-secondary [overflow-wrap:anywhere]">
          {list(fields.map((f) => ({ label: f.label, sectionKey: f.sectionKey, section: f.sectionLabel })))}
        </p>
      </div>
      <Button type="button" onClick={onFillIn}>{t("fillIn.open")}</Button>
    </section>
  );
}
