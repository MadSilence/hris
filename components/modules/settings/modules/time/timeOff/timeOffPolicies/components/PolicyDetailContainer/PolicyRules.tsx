"use client";

import { useState, type FC } from "react";
import { useTranslations } from "next-intl";
import {
  Calendar03Icon, HourglassIcon, InfinityIcon, PaintBoardIcon, PencilEdit02Icon, Refresh04Icon, Task01Icon,
} from "@hugeicons/core-free-icons";
import {
  TimeOffPolicyCarryoverType, TimeOffPolicyRenewalType, TimeOffPolicyUnit,
} from "@/api/modules/timeOff/timeOffPolicies/dto";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { LawChangeDialog } from "@/components/modules/settings/modules/time/timeOff/leaveLaw/components";
import { useLeaveLawChanges } from "@/components/modules/settings/modules/time/timeOff/leaveLaw/hooks";
import { newsOf } from "@/components/modules/settings/modules/time/timeOff/leaveLaw/lib";
import { longLeaveOf } from "@/models/timeOff/longLeave";
import { SettingsSheet } from "@/components/modules/settings/shared/SettingsSheet";
import { momentDay, useDisplayLocale, useShortDates } from "@/lib/date";
import type { TagColor } from "@/lib/theme/tags";
import { useTimeOffPolicyLastChange } from "../../hooks/useTimeOffPolicyLastChange";
import { Sentences, usePolicySentences, type SentencePart } from "../wizard/usePolicySentences";
import type { PolicyWizardValues } from "../wizard";
import { BelowLimitNote } from "./BelowLimitNote";
import { PolicyHistoryDialog } from "./PolicyHistoryDialog";

const ROWS: { part: SentencePart; icon: IconSvgElement }[] = [
  { part: "days", icon: Calendar03Icon },
  { part: "balance", icon: Refresh04Icon },
  { part: "requests", icon: Task01Icon },
  { part: "changes", icon: PencilEdit02Icon },
  { part: "timeAtWork", icon: HourglassIcon },
  { part: "name", icon: PaintBoardIcon },
];

/** A policy's settings: the numbers people ask about first, then every part in sentences. A row opens its step. */
export const PolicyRules: FC<{
  policyId: string;
  name: string;
  color: TagColor;
  values: PolicyWizardValues;
  /** Changes that are not live yet: the parts read as they will be, the numbers above them stay as they are. */
  notLive?: { values: PolicyWizardValues; changed: readonly SentencePart[] };
  /** The parts of a draft nobody has set up yet. */
  notSetUp: readonly SentencePart[];
  onChange?: (part: SentencePart) => void;
  /** Whether the reader may open what changed. */
  canSeeHistory: boolean;
  people: number;
  /** A country's law writes these rules, so what changed is told as a change of the law. */
  followsLaw?: boolean;
}> = ({ policyId, name, color, values, notLive, notSetUp, onChange, canSeeHistory, people, followsLaw = false }) => {
  const t = useTranslations("timeOff.policyPage");
  const tSteps = useTranslations("timeOff.policyWizard.steps");
  const sentences = usePolicySentences(notLive?.values ?? values, (_part, words) => (
    <span className="rounded-control bg-accent-subtle px-1.5 py-px text-accent-text">{words}</span>
  ));
  return (
    <div className="mx-auto flex w-full max-w-[1000px] flex-col gap-4">
      <Figures values={values} people={people} />
      {values.forHolidays ? <p className="-my-1 text-body text-secondary">{t("forHolidays")}</p> : null}
      <SettingsSheet className="max-w-none overflow-hidden">
        {ROWS.filter(({ part }) => sentences[part].length > 0).map(({ part, icon }) => {
          const title = part === "name" ? t("nameAndLook") : tSteps(part);
          return (
            <section key={part} aria-label={title} className="relative flex items-center gap-4 border-t border-divider px-7.5 py-4.5 first:border-t-0 has-[button]:hover:bg-accent-subtle">
              <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-pill bg-accent-subtle text-accent-text">
                <Icon icon={icon} size="md" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-card-title text-primary">{title}</h2>
                  {notLive?.changed.includes(part) ? (
                    <span className="flex items-center gap-2 text-hint text-accent-text">
                      <span aria-hidden className="size-2 rounded-pill bg-accent" />
                      {t("notLive.part")}
                    </span>
                  ) : null}
                </div>
                {notSetUp.includes(part) ? (
                  <p className="mt-1 text-body text-tertiary">{t("notSetUp")}</p>
                ) : (
                  <div className="mt-1"><Sentences of={sentences[part]} /></div>
                )}
                {part === "balance" ? <BelowLimitNote policyId={policyId} unit={values.unit} /> : null}
              </div>
              {onChange && !(values.forHolidays && part === "days") ? (
                <button
                  type="button"
                  onClick={() => onChange(part)}
                  aria-label={t("changePart", { part: title })}
                  className="shrink-0 text-body font-medium text-accent-text outline-none after:absolute after:inset-0 focus-visible:after:shadow-focus"
                >
                  {t("change")}
                </button>
              ) : null}
            </section>
          );
        })}
      </SettingsSheet>
      <LastChange policyId={policyId} name={name} color={color} canSeeHistory={canSeeHistory} followsLaw={followsLaw} />
    </div>
  );
};

/** Null while a day never runs out. */
const monthsToUse = (v: PolicyWizardValues): number | null =>
  v.takeLaterTerm === "LAW" ? v.takeLaterLaw?.months ?? null : v.takeLaterTerm === "OWN" ? Number(v.takeLaterMonths) || null : null;

const Figures: FC<{ values: PolicyWizardValues; people: number }> = ({ values: v, people }) => {
  const t = useTranslations("timeOff.policyPage.figures");
  const tAmount = useTranslations("timeOff.amount");
  const locale = useDisplayLocale();
  const dates = useShortDates();
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const paidDays = v.paid ? Number(v.paidFirstDays) || 0 : 0;
  const paid = {
    value: paidDays > 0 ? t("paidFirst", { count: paidDays }) : v.paid ? t("paid") : t("unpaid"),
    label: t("timeOff"),
  };
  const quota = Number(v.yearlyQuota) || 0;
  const carried = Number(v.carryoverLimit) || 0;
  const once = v.renewalType === TimeOffPolicyRenewalType.Manual;
  const months = monthsToUse(v);
  const long = longLeaveOf(v, quota);
  const figures: { value: string; label: string; endless?: boolean }[] = v.forHolidays
    ? [
        { value: t("days", { count: 1 }), label: t("perHoliday") },
        { value: months ? t("months", { count: months }) : t("noLimit"), label: t("toUse"), endless: !months },
        { value: number.format(people), label: t("people", { count: people }) },
        paid,
      ]
    : v.unlimitedQuota
    ? [
        { value: t("noLimit"), label: t("daysOff"), endless: true },
        paid,
        ...(v.headsUpAfterDays ? [{ value: t("days", { count: Number(v.headsUpAfterDays) || 0 }), label: t("thenAdminsHear") }] : []),
      ]
    : [
        long ? { value: tAmount("long", long), label: tAmount("once") } : {
          value: number.format(quota),
          label: v.unit === TimeOffPolicyUnit.Hours
            ? t("hoursPer", { count: quota, period: once ? "ONCE" : v.period })
            : t("daysPer", { count: quota, counting: v.countingMode, period: once ? "ONCE" : v.period }),
        },
        ...(once ? [] : [
          {
            value: v.renewalType === TimeOffPolicyRenewalType.Anniversary
              ? t("startDate")
              : dates.date(new Date(2024, Number(v.renewalFixedMonth) - 1, Number(v.renewalFixedDay)), { hideYear: true }),
            label: t("yearStarts"),
          },
          {
            value: v.carryoverType === TimeOffPolicyCarryoverType.None
              ? t("nothing")
              : v.carryoverType === TimeOffPolicyCarryoverType.Unlimited
                ? t("everything")
                : v.unit === TimeOffPolicyUnit.Hours ? t("hours", { count: carried }) : t("days", { count: carried }),
            label: t("carryOver"),
          },
        ]),
        paid,
      ];
  return (
    <SettingsSheet className="max-w-none px-8.5 py-5.5">
      <dl className="grid grid-cols-2 gap-6 sm:auto-cols-fr sm:grid-flow-col sm:grid-cols-none">
        {figures.map((figure) => (
          <div key={figure.label} className="flex flex-col-reverse justify-end">
            <dt className="text-hint text-tertiary">{figure.label}</dt>
            <dd className="flex items-center gap-2 text-section-title text-primary">
              {figure.endless ? <Icon icon={InfinityIcon} size="md" className="text-accent-text" /> : null}
              {figure.value}
            </dd>
          </div>
        ))}
      </dl>
    </SettingsSheet>
  );
};

const LastChange: FC<{ policyId: string; name: string; color: TagColor; canSeeHistory: boolean; followsLaw: boolean }> = ({
  policyId, name, color, canSeeHistory, followsLaw,
}) => {
  const t = useTranslations("timeOff.policyPage.history");
  const dates = useShortDates();
  const { data } = useTimeOffPolicyLastChange(policyId);
  const law = useLeaveLawChanges(policyId, followsLaw);
  const [open, setOpen] = useState(false);
  const news = newsOf(law.data ?? [])[0];
  if (followsLaw && news) {
    return (
      <div className="px-1 text-label font-normal text-tertiary">
        {t("last", { date: dates.date(news.lawFrom), hasPerson: "no", person: "" })}
        {" · "}
        <button type="button" onClick={() => setOpen(true)} className="font-medium text-accent-text outline-none hover:underline focus-visible:shadow-focus">
          {t("see")}
        </button>
        {open ? <LawChangeDialog news={news} onPage onClose={() => setOpen(false)} /> : null}
      </div>
    );
  }
  if (!data?.at) return null;
  return (
    <div className="px-1 text-label font-normal text-tertiary">
      {t("last", { date: dates.date(momentDay(data.at)), hasPerson: data.byName ? "yes" : "no", person: data.byName ?? "" })}
      {canSeeHistory ? (
        <>
          {" · "}
          <button type="button" onClick={() => setOpen(true)} className="font-medium text-accent-text outline-none hover:underline focus-visible:shadow-focus">
            {t("see")}
          </button>
        </>
      ) : null}
      {open ? <PolicyHistoryDialog policyId={policyId} name={name} color={color} onClose={() => setOpen(false)} /> : null}
    </div>
  );
};

/** The page while the policy is on its way: the same two cards. */
export const PolicyRulesSkeleton: FC = () => {
  const t = useTranslations("common");
  return (
    <div role="status" aria-label={t("states.loadingShort")} className="mx-auto flex w-full max-w-[1000px] flex-col gap-4">
      <SettingsSheet className="grid max-w-none grid-cols-4 gap-6 px-8.5 py-5.5">
        {[0, 1, 2, 3].map((figure) => (
          <div key={figure} className="flex flex-col gap-2">
            <span className="shimmer h-5 w-16 rounded-control bg-mist" />
            <span className="shimmer h-3.5 w-28 rounded-control bg-mist" />
          </div>
        ))}
      </SettingsSheet>
      <SettingsSheet className="max-w-none">
        {ROWS.map(({ part }) => (
          <div key={part} className="flex items-center gap-4 border-t border-divider px-7.5 py-4.5 first:border-t-0">
            <span className="shimmer size-10 rounded-pill bg-mist" />
            <div className="flex flex-1 flex-col gap-2.5">
              <span className="shimmer h-4 w-24 rounded-control bg-mist" />
              <span className="shimmer h-5 w-3/5 rounded-control bg-mist" />
            </div>
          </div>
        ))}
      </SettingsSheet>
    </div>
  );
};
