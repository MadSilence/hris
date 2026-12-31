"use client";

import { useTranslations } from "next-intl";
import { Analytics01Icon } from "@hugeicons/core-free-icons";
import { SettingsSection } from "@/components/ui/SettingsSheet";
import type { TrialView } from "@/models/demo";

/** The trial's days: the used part in the accent; the part just given, right after it, in a light green. */
export function UsageSection({ view }: { view: TrialView }) {
  const t = useTranslations("demo.trial.card");
  const total = view.daysTotal;
  const used = Math.max(0, total - view.daysLeft);
  const added = view.grant?.days ?? 0;
  const share = (value: number) => (total > 0 ? Math.min(100, Math.max(0, (value / total) * 100)) : 0);
  // No bar for the assistant's credits while nothing counts them.
  return (
    <SettingsSection icon={Analytics01Icon} title={t("title")}>
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-label text-primary">
            {t("days")}
            {added > 0 && (
              <span className="inline-flex h-5 items-center rounded-pill bg-status-approved-bg px-2 text-hint font-semibold text-status-approved-text">
                {t("addedDays", { days: added })}
              </span>
            )}
          </span>
          <span className="text-label font-normal text-secondary tabular-nums">{t("used", { used, total })}</span>
        </div>
        <div
          role="meter"
          aria-label={t("days")}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={used}
          className="relative h-1.5 w-full overflow-hidden rounded-pill bg-subtle"
        >
          <div className="absolute inset-y-0 left-0 bg-accent" style={{ width: `${share(used)}%` }} />
          {added > 0 && (
            <div className="absolute inset-y-0 bg-status-approved-fill/35" style={{ left: `${share(used)}%`, width: `${share(Math.min(added, view.daysLeft))}%` }} />
          )}
        </div>
      </div>
    </SettingsSection>
  );
}
