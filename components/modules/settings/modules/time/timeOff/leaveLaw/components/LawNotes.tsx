"use client";

import { useState, type FC, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { useDisplayLanguage, useDisplayLocale, useShortDates } from "@/lib/date";
import { messageForError } from "@/lib/errors/errorMessages";
import { showError } from "@/lib/errors/errorToast";
import { countryName } from "@/models/attribute/managedCatalogs";
import { useDayAmount } from "@/models/timeOff/formatDayAmount";
import { useHideLeaveLawChange, useLeaveLawChanges, useRemoveLeaveLawDrafts } from "../hooks";
import { daysOf, newsOf, type LawNews } from "../lib";
import { LawChangeDialog } from "./LawChangeDialog";
import { LawFlag } from "./LawFlag";

const LINK = "font-medium text-accent-text outline-none hover:underline focus-visible:shadow-focus";

const Note: FC<{ countryCode?: string; title: string; children: ReactNode; aside?: ReactNode }> = ({ countryCode, title, children, aside }) => (
  <section aria-label={title} className="mx-auto mb-5 flex w-full max-w-[1000px] items-center gap-5 rounded-panel bg-accent-subtle px-7 py-6">
    {countryCode ? <LawFlag countryCode={countryCode} size="xl" className="border-0" /> : null}
    <div className="flex min-w-0 flex-1 flex-col">
      <h2 className="text-card-title text-primary">{title}</h2>
      {children}
    </div>
    {aside ? <span className="self-start">{aside}</span> : null}
  </section>
);

/**
 * The first visit: the drafts made from the law, and the two ways out of them.
 * `countryCode` is left out when they follow the laws of several countries.
 */
export const LawDraftsNote: FC<{ countryCode?: string; count: number; onPickCountry: () => void }> = ({ countryCode, count, onPickCountry }) => {
  const t = useTranslations("timeOff.law.first");
  const language = useDisplayLanguage();
  const remove = useRemoveLeaveLawDrafts();
  const [asking, setAsking] = useState(false);
  const country = countryCode ? countryName(countryCode, language) : null;
  return (
    <Note countryCode={countryCode} title={country ? t("title", { country }) : t("titleSeveral")}>
      <p className="text-body text-secondary">{t("text", { count })}</p>
      <p className="mt-2.5 text-label font-normal text-tertiary">
        {t.rich("other", {
          pick: (words) => <button type="button" onClick={onPickCountry} className={LINK}>{words}</button>,
          scratch: (words) => <button type="button" onClick={() => setAsking(true)} className={LINK}>{words}</button>,
        })}
      </p>
      <ConfirmActionModal
        isOpen={asking}
        title={country ? t("removeTitle", { count }) : t("removeTitleSeveral")}
        description={country ? t("removeText", { country }) : t("removeTextSeveral", { count })}
        confirmLabel={t("removeConfirm")}
        destructive
        onCancelAction={() => setAsking(false)}
        onRunAction={async () => {
          try {
            await remove.mutateAsync();
            setAsking(false);
            return null;
          } catch (failure) {
            return messageForError(failure);
          }
        }}
      />
    </Note>
  );
};

/** A note for every change of a law that nobody has hidden; hiding is for everybody. */
export const LawChangedNotes: FC<{ canHide: boolean }> = ({ canHide }) => {
  const { data } = useLeaveLawChanges();
  return <>{newsOf(data ?? []).map((news) => <ChangedNote key={`${news.countryCode} ${news.lawFrom}`} news={news} canHide={canHide} />)}</>;
};

const ChangedNote: FC<{ news: LawNews; canHide: boolean }> = ({ news, canHide }) => {
  const t = useTranslations("timeOff.law.changed");
  const language = useDisplayLanguage();
  const locale = useDisplayLocale();
  const dates = useShortDates();
  const { format } = useDayAmount();
  const hide = useHideLeaveLawChange();
  const [open, setOpen] = useState(false);
  const only = news.policies.length === 1 ? news.policies[0] : null;
  const days = only ? daysOf(only) : null;

  const told = !only
    ? t("many", {
        count: news.policies.length,
        names: new Intl.ListFormat(locale, { type: "conjunction" }).format(news.policies.map((one) => one.policyName)),
      })
    : !days
      ? t("one", { name: only.policyName })
      : [
          t("oneDays", {
            name: only.policyName,
            now: t("days", { count: days.now, amount: format(days.now), counting: only.counting }),
            was: format(days.was),
            period: only.once ? "ONCE" : only.period,
          }),
          days.now < days.was
            ? t("nobodyLoses")
            : only.peopleGiven > 0
              ? t("updatedAnd", {
                  people: t("peopleGot", {
                    count: only.peopleGiven, days: only.daysGiven, amount: format(only.daysGiven), alike: only.givenAlike ? "yes" : "no",
                  }),
                })
              : t("updated"),
        ].join(" ");

  return (
    <Note
      countryCode={news.countryCode}
      title={t("title", { country: countryName(news.countryCode, language), date: dates.date(news.lawFrom) })}
      aside={canHide ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={t("hide")}
          disabled={hide.isPending}
          onClick={() => hide.mutate({ countryCode: news.countryCode, lawFrom: news.lawFrom }, { onError: (failure) => showError(failure) })}
          className="text-secondary"
        >
          <Icon icon={Cancel01Icon} size="sm" />
        </Button>
      ) : null}
    >
      <p className="text-body text-secondary">{told}</p>
      <button type="button" onClick={() => setOpen(true)} className={`mt-2.5 self-start text-label ${LINK}`}>{t("see")}</button>
      {open ? <LawChangeDialog news={news} onClose={() => setOpen(false)} /> : null}
    </Note>
  );
};
