"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Dialog, DialogContent, DialogDescription } from "@/components/desact/dialog";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ScrollFade } from "@/components/ui/ScrollFade";
import { TruncatedText } from "@/components/ui/DataTable";
import { PersonAvatar } from "@/components/modules/organization/components/PeopleTable/PeopleCell";
import { useDateFormatter } from "@/lib/date";
import { cn } from "@/lib/cn";
import type { SalaryChangeItemDTO } from "@/models/salary";
import { useMoney } from "../hideAmounts";
import { SalaryDialogHeader } from "../components/SalaryDialogHeader";
import { YearPills } from "../components/YearPills";
import { useSalaryChanges } from "../hooks/useSalaryQueries";

/**
 * All changes (SK13, SK13b, SK13c): a centred window, 780, as the time-off balance history. A grey "Now" card with
 * Change salary; year pills; one line per change — the date in its own column, the amount and its % chip, why with the
 * note under it (it wraps), who changed it quiet on the right (avatar 20 and the name, cut at 160 with the light
 * tooltip). The scheduled change first, on the accent tint, with a "Scheduled" tag. Hide amounts here is the tab's.
 */
export function AllChangesDialog({
  open,
  onOpenChange,
  userId,
  canEdit,
  onChangeSalary,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  canEdit: boolean;
  onChangeSalary: () => void;
}) {
  const t = useTranslations("salary");
  const formatDate = useDateFormatter();
  const { money } = useMoney();
  const [year, setYear] = useState<number | null>(null);
  const { data, isLoading, error, refetch } = useSalaryChanges(userId, year, open);
  const now = data?.now ?? null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent frame="simple" className="flex flex-col gap-5 sm:max-w-[780px]">
        <SalaryDialogHeader title={t("changes.title")} />
        <DialogDescription className="sr-only">{t("changes.title")}</DialogDescription>

        {now ? (
          <div className="flex items-center gap-4 rounded-card bg-subtle px-5 py-4">
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-label font-normal text-primary">{t("changes.now")}</span>
              <span className="flex items-baseline gap-2">
                <span className="font-heading text-section-title text-primary tabular-nums">
                  {money({ amount: now.amount, currency: now.currency })}
                </span>
                <span className="text-body text-secondary">{t(now.basis === "HOUR" ? "per.HOUR" : "per.MONTH")}</span>
              </span>
            </div>
            {canEdit ? (
              <Button type="button" variant="secondary" onClick={onChangeSalary}>
                {t("panel.changeSalary")}
              </Button>
            ) : null}
          </div>
        ) : null}

        {data && data.years.length > 0 ? (
          <YearPills years={data.years} value={year} onChange={setYear} allLabel={t("changes.all")} label={t("changes.years")} />
        ) : null}

        {error ? (
          <ErrorState compact error={error} title={t("error.title")} onRetry={() => void refetch()} />
        ) : isLoading || !data ? (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : data.items.length === 0 ? (
          <p className="py-6 text-center text-body text-tertiary">{t("changes.empty", { year: year ?? "" })}</p>
        ) : (
          <ScrollFade className="-mx-2 flex max-h-[min(440px,calc(100vh-22rem))] flex-col">
            {data.items.map((item, i) => (
              <ChangeRow key={item.id} item={item} last={i === data.items.length - 1} money={money} formatDate={formatDate} />
            ))}
          </ScrollFade>
        )}
      </DialogContent>
    </Dialog>
  );
}

function ChangeRow({
  item,
  last,
  money,
  formatDate,
}: {
  item: SalaryChangeItemDTO;
  last: boolean;
  money: ReturnType<typeof useMoney>["money"];
  formatDate: ReturnType<typeof useDateFormatter>;
}) {
  const t = useTranslations("salary");
  const { percent } = useMoney();
  const why = item.reason ? t(`change.reason.${item.reason}`) : t("changes.start");
  const showPercent = item.percent !== null && (item.kind === "RAISE" || item.kind === "CUT");
  return (
    <div
      className={cn(
        "grid grid-cols-[110px_180px_minmax(0,1fr)_160px] items-start gap-4 px-4 py-3.5",
        item.scheduled ? "rounded-popover bg-accent-subtle" : !last && "border-b border-divider",
      )}
    >
      <span className="text-body text-secondary">{formatDate(item.effectiveFrom)}</span>
      <span className="flex items-center gap-2">
        <span className="text-body font-semibold text-primary tabular-nums">{money({ amount: item.amount, currency: item.currency })}</span>
        {showPercent && item.percent !== null ? (
          <span className="inline-flex h-5.5 items-center rounded-pill bg-card px-1.5 text-hint font-semibold text-accent-text ring-1 ring-accent-ring">
            {item.percent >= 0 ? "↑" : "↓"} {percent(item.percent)}
          </span>
        ) : item.kind === "NEW_CURRENCY" ? (
          <span className="inline-flex h-5.5 items-center rounded-pill bg-card px-1.5 text-hint font-semibold text-accent-text ring-1 ring-accent-ring">
            {t("panel.newCurrency")}
          </span>
        ) : null}
      </span>
      <span className="flex min-w-0 flex-col gap-1">
        <span className="flex items-center gap-2">
          <span className="text-body font-medium text-primary">{why}</span>
          {item.scheduled ? (
            <span className="inline-flex h-5 items-center rounded-pill bg-card px-1.5 text-hint font-semibold text-accent-text">
              {t("changes.scheduled")}
            </span>
          ) : null}
        </span>
        {item.note ? <span className="text-body break-words text-secondary">{t("changes.note", { note: item.note })}</span> : null}
      </span>
      <span className="flex min-w-0 items-center justify-end gap-2">
        {item.createdBy ? (
          <>
            <PersonAvatar name={item.createdBy.fullName} size="ref" />
            <TruncatedText text={item.createdBy.fullName} className="text-body text-secondary" />
          </>
        ) : null}
      </span>
    </div>
  );
}
