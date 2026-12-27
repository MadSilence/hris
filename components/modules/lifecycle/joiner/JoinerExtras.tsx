"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { PersonAvatar } from "@/components/modules/automations/shared";
import { cn } from "@/lib/cn";
import { useTimeFormatter } from "@/lib/date";
import type { JoinerPageExtras, JoinerPagePerson } from "@/models/lifecycle";
import { CompanyMark } from "./JoinerShell";

const CARD = "rounded-widget bg-card sm:rounded-joiner-hero";
const CARD_TITLE = "font-heading text-joiner-section-phone text-primary sm:text-joiner-first-day";

/** Who somebody is to the joiner: their part here, else their job. Initials only — the page carries no photos. */
const PersonLine: React.FC<{ person: JoinerPagePerson; size?: 44 | 48; className?: string }> = ({ person, size = 44, className }) => {
  const t = useTranslations("joiner");
  const line = person.role ? t(`page.role.${person.role}`) : person.jobTitle;
  return (
    <span className={cn("flex min-w-0 items-center gap-3.5", className)}>
      <PersonAvatar name={person.name} size={size} className="shrink-0" />
      <span className="flex min-w-0 flex-col">
        <b className="truncate text-status-line font-semibold text-primary">{person.name}</b>
        {line && <span className="truncate text-label font-normal text-tertiary sm:text-body">{line}</span>}
      </span>
    </span>
  );
};

/** The welcome message and who signs it: a colleague, or the company when nobody does. */
export const WelcomeCard: React.FC<{
  welcome: JoinerPageExtras["welcome"];
  companyName: string | null;
  logoUrl?: string | null;
}> = ({ welcome, companyName, logoUrl }) => {
  const t = useTranslations("joiner");
  if (!welcome) return null;
  return (
    <section
      aria-label={t("page.message")}
      className={cn(CARD, "mt-3 flex flex-col gap-4 p-5 sm:mt-4 sm:flex-row sm:items-center sm:justify-between sm:gap-12 sm:p-9")}
    >
      <p className="max-w-[800px] min-w-0 font-heading text-joiner-message-phone break-words whitespace-pre-wrap text-primary sm:text-joiner-lead">
        {welcome.text}
      </p>
      {welcome.signedBy ? (
        <PersonLine person={welcome.signedBy} className="gap-3 sm:max-w-[320px] sm:shrink-0" />
      ) : (
        companyName && (
          <span className="flex min-w-0 items-center gap-3 sm:max-w-[320px] sm:shrink-0">
            <CompanyMark name={companyName} logoUrl={logoUrl} large />
            <b className="truncate text-status-line font-semibold text-primary">{t("page.everyoneAt", { company: companyName })}</b>
          </span>
        )
      )}
    </section>
  );
};

/** The first day's plan and the people beside it; either one alone takes the whole width. */
export const FirstDayAndPeople: React.FC<{ extras: JoinerPageExtras | null | undefined }> = ({ extras }) => {
  const t = useTranslations("joiner");
  const time = useTimeFormatter();
  const day = extras?.firstDay ?? [];
  const people = extras?.people ?? [];

  if (day.length === 0) {
    if (people.length === 0) return null;
    return (
      <section className="mt-7 sm:mt-10">
        <h2 className="font-heading text-joiner-section-phone text-primary sm:text-joiner-section">{t("page.whoYouMeet")}</h2>
        <ul className="mt-3 grid gap-3 sm:mt-5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {people.map((person, i) => (
            <li key={i} className="flex min-w-0 rounded-widget bg-card px-5 py-4 sm:py-6">
              <PersonLine person={person} size={48} />
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <div className={cn("mt-7 grid gap-3 sm:mt-9 sm:gap-4", people.length > 0 && "lg:grid-cols-[1fr_389px]")}>
      <section className={cn(CARD, "min-w-0 p-5 sm:px-9 sm:py-7")}>
        <h2 className={CARD_TITLE}>{t("page.firstDay")}</h2>
        <ol className="mt-2 divide-y divide-divider">
          {day.map((row, i) => (
            <li key={i} className="flex items-center py-2 sm:py-2.5">
              <b className="w-20 shrink-0 font-heading text-joiner-button text-accent-text sm:w-24 sm:text-joiner-section-phone">
                {time.ofDay(row.time)}
              </b>
              <span className="flex min-w-0 flex-col">
                <b className="text-status-line font-semibold break-words text-primary sm:text-joiner-button-s">{row.what}</b>
                {row.where && <span className="text-label font-normal break-words text-tertiary sm:text-body">{row.where}</span>}
              </span>
            </li>
          ))}
        </ol>
      </section>
      {people.length > 0 && (
        <section className={cn(CARD, "min-w-0 p-5 sm:px-8 sm:py-7")}>
          <h2 className={CARD_TITLE}>{t("page.whoYouMeet")}</h2>
          <ul className="mt-2 divide-y divide-divider">
            {people.map((person, i) => (
              <li key={i} className="flex min-w-0 py-2.5 sm:py-4">
                <PersonLine person={person} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};
