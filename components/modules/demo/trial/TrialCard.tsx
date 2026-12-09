"use client";

import { useTranslations } from "next-intl";
import { useShortDates } from "@/lib/date";
import type { TrialGrant, TrialView } from "@/models/demo";

/** A meter 8 high: the used part in the accent; the part just added, at the end, in a light green. */
function Meter({
  label,
  used,
  total,
  added,
  chip,
}: {
  label: string;
  used: number;
  total: number;
  added: number;
  chip: string | null;
}) {
  const t = useTranslations("demo.trial.card");
  const share = (value: number) => (total > 0 ? Math.min(100, Math.max(0, (value / total) * 100)) : 0);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-label text-secondary">
          {label}
          {chip && (
            <span className="inline-flex h-5 items-center rounded-pill bg-status-approved-bg px-2 text-hint font-semibold text-status-approved-text">
              {chip}
            </span>
          )}
        </span>
        <span className="text-label font-normal text-tertiary tabular-nums">{t("used", { used, total })}</span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={used}
        className="relative h-2 w-full overflow-hidden rounded-pill bg-mist"
      >
        <div className="absolute inset-y-0 left-0 bg-accent" style={{ width: `${share(used)}%` }} />
        {added > 0 && (
          <div className="absolute inset-y-0 right-0 bg-status-approved-fill/35" style={{ width: `${share(added)}%` }} />
        )}
      </div>
    </div>
  );
}

/** "Free trial": when it started and ends, and the two meters. The days-left chip only where the block above has none. */
export function TrialCard({ view, showDaysLeft, grant }: { view: TrialView; showDaysLeft: boolean; grant: TrialGrant | null }) {
  const t = useTranslations("demo.trial.card");
  const dates = useShortDates();
  const start = dates.date(view.startedAt, { weekday: true });
  const end = view.endsAt ? dates.date(view.endsAt, { weekday: true }) : "";
  const daysUsed = Math.max(0, view.daysTotal - view.daysLeft);

  return (
    <section className="flex flex-col gap-6 rounded-card border border-divider bg-card p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col">
          <h2 className="text-account-section text-primary">{t("title")}</h2>
          <p className="text-hint text-tertiary">
            {grant
              ? t.rich("span", { start, end, b: (chunks) => <span className="font-semibold text-primary">{chunks}</span> })
              : t("spanPlain", { start, end })}
          </p>
        </div>
        {showDaysLeft && (
          <span className="inline-flex h-6 shrink-0 items-center rounded-pill bg-mist px-2 text-hint font-medium text-secondary">
            {t("daysLeft", { days: view.daysLeft })}
          </span>
        )}
      </div>
      <div className="flex flex-col gap-6">
        <Meter
          label={t("days")}
          used={daysUsed}
          total={view.daysTotal}
          added={grant?.days ?? 0}
          chip={grant && grant.days > 0 ? t("addedDays", { days: grant.days }) : null}
        />
        <Meter
          label={t("credits")}
          used={view.creditsUsed}
          total={view.creditsTotal}
          added={grant?.credits ?? 0}
          chip={grant && grant.credits > 0 ? t("addedCredits", { credits: grant.credits }) : null}
        />
      </div>
    </section>
  );
}
