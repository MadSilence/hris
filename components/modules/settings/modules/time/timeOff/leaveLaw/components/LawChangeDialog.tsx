"use client";

import type { FC, ReactNode } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { LeaveLawChangeDTO } from "@/api/modules/timeOff/leaveLaw/dto";
import { Button } from "@/components/desact/button";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/desact/dialog";
import { usePolicyChangeWords } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/components/PolicyDetailContainer/usePolicyChangeWords";
import { PolicyMarker } from "@/components/ui/PolicyMarker";
import { useDisplayLanguage, useShortDates } from "@/lib/date";
import { countryName } from "@/models/attribute/managedCatalogs";
import { useDayAmount } from "@/models/timeOff/formatDayAmount";
import { daysOf, type LawNews } from "../lib";

const hrefOf = (change: LeaveLawChangeDTO) => `/settings/time/leave-type/${change.leaveTypeId}/policies/${change.policyId}`;

/** What a country's new law did to the policies that follow it. Mounted while open; `onPage` when opened from the policy itself. */
export const LawChangeDialog: FC<{ news: LawNews; onPage?: boolean; onClose: () => void }> = ({ news, onPage, onClose }) => {
  const t = useTranslations("timeOff.law.changed");
  const language = useDisplayLanguage();
  const dates = useShortDates();
  const { format } = useDayAmount();
  const country = countryName(news.countryCode, language);
  const date = dates.date(news.lawFrom);
  const only = news.policies.length === 1 ? news.policies[0] : null;
  const days = only ? daysOf(only) : null;

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent aria-describedby={undefined} className="grid max-h-[calc(100vh-4rem)] grid-rows-[auto_minmax(0,1fr)_auto] sm:max-w-[600px]">
        <DialogTitle className="flex min-w-0 items-center gap-2 pr-8">
          {only ? (
            <>
              <span className="shrink-0">{t("titleOne")}</span>
              <PolicyMarker color={only.color} />
              <span className="truncate">{only.policyName}</span>
            </>
          ) : t("titleMany", { date })}
        </DialogTitle>
        <div className="flex min-h-0 flex-col gap-6 overflow-y-auto">
          <p className="text-body text-secondary">
            {only
              ? t(days ? (days.now > days.was ? "introMore" : "introFewer") : "introOne", { country, date })
              : t("introMany", { country })}
          </p>
          {news.policies.map((change) => (
            <section key={change.policyId} aria-label={change.policyName}>
              {only ? null : (
                <div className="flex items-center gap-2.5 border-b border-divider pb-2.5">
                  <PolicyMarker color={change.color} />
                  <h3 className="min-w-0 flex-1 truncate text-record font-semibold text-primary">{change.policyName}</h3>
                  <Link href={hrefOf(change)} aria-label={t("openPolicy", { name: change.policyName })} className="text-label text-accent-text no-underline outline-none hover:underline focus-visible:shadow-focus">
                    {t("open")}
                  </Link>
                </div>
              )}
              <Rows change={change} />
            </section>
          ))}
          <p className="text-hint text-tertiary">
            {only && days && days.now < days.was
              ? t("keep", { days: t("days", { count: days.was, amount: format(days.was), counting: "PLAIN" }) })
              : t(only ? "ownOne" : "ownMany")}
          </p>
        </div>
        <DialogFooter>
          {only && !onPage ? (
            <Button asChild><Link href={hrefOf(only)}>{t("openPolicy", { name: only.policyName })}</Link></Button>
          ) : (
            <Button type="button" onClick={onClose}>{t("gotIt")}</Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const Rows: FC<{ change: LeaveLawChangeDTO }> = ({ change }) => {
  const t = useTranslations("timeOff.law.changed");
  const tParts = useTranslations("timeOff.policyHistory.parts");
  const say = usePolicyChangeWords();
  const dates = useShortDates();
  const { format } = useDayAmount();
  const days = daysOf(change);
  const amount = (count: number, counting: string) => t("days", { count, amount: format(count), counting });
  return (
    <dl>
      {days ? (
        <Row label={t("daysA", { period: change.once ? "ONCE" : change.period })}>
          <Was>{amount(days.was, change.counting)}</Was>
          <Now>{amount(days.now, change.counting)}</Now>
        </Row>
      ) : null}
      {change.changes.filter((one) => !(days && one.field === "yearlyQuota")).map((one) => {
        const { was, now } = say(one);
        return (
          <Row key={one.field} label={one.part ? tParts(one.part) : t("rules")}>
            {was !== null ? <Was>{was}</Was> : null}
            <Now>{now}</Now>
          </Row>
        );
      })}
      {change.people > 0 ? (
        <Row label={t("people")}>
          <Now>
            {days && days.now < days.was
              ? t("peopleKeep", { count: change.people })
              : change.peopleGiven > 0
                ? t("peopleGot", { count: change.peopleGiven, days: change.daysGiven, amount: format(change.daysGiven), alike: change.givenAlike ? "yes" : "no" })
                : t("countsFrom", { date: dates.date(change.lawFrom, { hideYear: true }) })}
          </Now>
        </Row>
      ) : null}
      {days && days.now < days.was && change.people > 0 ? (
        <Row label={t("fromNext")}><Now>{amount(days.now, "PLAIN")}</Now></Row>
      ) : null}
    </dl>
  );
};

const Row: FC<{ label: string; children: ReactNode }> = ({ label, children }) => (
  <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 border-b border-divider py-3 text-body">
    <dt className="text-tertiary">{label}</dt>
    <dd className="flex flex-wrap items-center gap-x-2">{children}</dd>
  </div>
);

const Was: FC<{ children: ReactNode }> = ({ children }) => (
  <><s className="text-tertiary">{children}</s><span aria-hidden className="text-tertiary">→</span></>
);

const Now: FC<{ children: ReactNode }> = ({ children }) => <span className="font-semibold text-primary">{children}</span>;
