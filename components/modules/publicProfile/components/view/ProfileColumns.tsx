"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { AddIcon, BirthdayCakeIcon, Calendar03Icon } from "@hugeicons/core-free-icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { Icon } from "@/components/desact/icon";
import { useDateFormatter, useShortDates, localToday } from "@/lib/date";
import { cn } from "@/lib/cn";
import type { Birthday, PublicProfileRef, Teammates } from "@/models/publicProfile";
import { nextBirthday, peopleBySkillHref, peopleByTeamHref, publicProfileHref, spanOf, untilOf } from "../../lib";
import { DateItem } from "./DateItem";
import { initialsOf } from "@/models/user/personName";
import { useHint } from "@/components/modules/hints";

export const ColumnHeading: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h3 className="mb-[18px] font-heading text-profile-heading text-primary">{children}</h3>
);

/** "Add skills", "Add languages" — the own empty page's way into Edit. */
export const AddLink: React.FC<{ onClick: () => void; children: React.ReactNode }> = ({ onClick, children }) => (
  <button type="button" onClick={onClick} className="inline-flex items-center gap-1.5 text-label text-accent-text hover:underline">
    <Icon icon={AddIcon} size="sm" />
    {children}
  </button>
);

export const WorksWithColumn: React.FC<{ teams: Teammates[] }> = ({ teams }) => {
  const t = useTranslations("publicProfile");
  return (
    <div className="-mt-2.5 flex flex-col gap-5">
      {teams.map((team) => (
        <div key={team.teamId} className="flex flex-col">
          <p className="mb-2 text-label font-normal text-secondary">
            {t("page.teamPeople", { team: team.teamName, count: team.peopleCount })}
          </p>
          <ul className="flex flex-col">
            {team.people.map((p) => (
              <li key={p.id}>
                <Link href={publicProfileHref(p.id)} className="group flex items-center gap-2.5 py-1.5">
                  <Avatar className="size-8">
                    {p.avatarUrl ? <AvatarImage src={p.avatarUrl} alt="" /> : null}
                    <AvatarFallback name={p.displayName}>{initialsOf(p.displayName)}</AvatarFallback>
                  </Avatar>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-body font-medium text-primary group-hover:underline">{p.displayName}</span>
                    {p.jobTitle && <span className="truncate text-label font-normal text-secondary">{p.jobTitle}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {team.peopleCount - 1 > team.people.length && (
            <Link href={peopleByTeamHref(team.teamId)} className="mt-1 text-label text-accent-text hover:underline">
              {t("page.seeAll", { count: team.peopleCount })}
            </Link>
          )}
        </div>
      ))}
    </div>
  );
};

const tagClass = "inline-flex h-[30px] max-w-full items-center rounded-pill border border-field bg-card px-[13px] text-label text-primary";

/** Every skill as a pill, wrapping; each leads to everyone in the company good at it, once that list is known. */
export const GoodAtColumn: React.FC<{ skills: PublicProfileRef[]; skillsFieldId: string | null }> = ({ skills, skillsFieldId }) => {
  const t = useTranslations("publicProfile");
  const skillHint = useHint("skills", Boolean(skillsFieldId) && skills.length > 0, { values: { skill: skills[0]?.name ?? "" } });
  return (
    <ul className="flex flex-wrap gap-x-1.5 gap-y-2">
      {skills.map((skill, i) => (
        <li key={skill.id} className="max-w-full">
          {skillsFieldId ? (
            <Link
              {...(i === 0 ? skillHint : {})}
              href={peopleBySkillHref(skillsFieldId, skill.id)}
              title={t("page.skillPeople", { skill: skill.name })}
              className={cn(tagClass, "hover:border-strong hover:bg-subtle")}
            >
              <span className="truncate">{skill.name}</span>
            </Link>
          ) : (
            <span className={tagClass}>
              <span className="truncate">{skill.name}</span>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
};

/** Birthday and the time at the company; `birthdaySlot` replaces the birthday's line in Edit (it takes a switch). */
export const DatesColumn: React.FC<{
  birthday?: Birthday | null;
  hireDate?: string | null;
  terminationDate?: string | null;
  inactive: boolean;
  company?: string | null;
  birthdaySlot?: React.ReactNode;
}> = ({ birthday, hireDate, terminationDate, inactive, company, birthdaySlot }) => {
  const t = useTranslations("publicProfile");
  const dates = useShortDates();
  const formatDate = useDateFormatter();
  const today = localToday();

  const next = birthday ? nextBirthday(birthday, today) : null;
  const span = spanOf(hireDate, untilOf(inactive ? terminationDate : null, today));
  const spanText = !span
    ? null
    : span.years && span.months
      ? t("dates.yearsMonths", { years: span.years, months: span.months })
      : span.years
        ? t("dates.years", { years: span.years })
        : t("dates.months", { months: span.months });
  const atLabel = inactive
    ? company
      ? t("dates.at", { company })
      : t("dates.atNoName")
    : company
      ? t("dates.since", { company })
      : t("dates.sinceNoName");

  return (
    <div className="flex flex-col gap-5">
      {next && birthday && (
        <div className="flex flex-col gap-2">
          <DateItem
            icon={BirthdayCakeIcon}
            label={t("dates.birthday")}
            value={birthday.year
              ? dates.long(new Date(birthday.year, birthday.month - 1, birthday.day))
              : dates.long(next.date, { hideYear: true })}
            sub={next.days === 0 ? t("dates.today") : t("dates.inDays", { count: next.days })}
          />
          {birthdaySlot}
        </div>
      )}
      {hireDate && (
        <DateItem
          icon={Calendar03Icon}
          label={atLabel}
          value={inactive && terminationDate ? dates.range(hireDate, terminationDate) : formatDate(hireDate, { style: "medium" })}
          sub={spanText}
        />
      )}
    </div>
  );
};
