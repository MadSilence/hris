"use client";

import { useTranslations } from "next-intl";
import { Delete02Icon, UserRemove01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import type { DuePerson } from "@/models/leaverRetention";

/** More names than this would push the two lists out of the window. */
const NAMED = 8;

const GOES = ["contacts", "profile", "documents", "pay", "notes"] as const;
const STAYS = ["dates", "department", "job", "office", "reason"] as const;

/** What the question is about: whom it erases, what goes and what stays without a name. */
export const ErasePreview: React.FC<{ people: DuePerson[] }> = ({ people }) => {
  const t = useTranslations("settings.dataPrivacy.due");
  // One too many is named rather than counted.
  const named = people.length <= NAMED + 1 ? people : people.slice(0, NAMED);
  return (
    <div className="flex flex-col gap-[18px]">
      <ul className="flex flex-wrap items-center gap-2">
        {named.map((person) => (
          <li key={person.userId} className="flex h-8 max-w-full items-center gap-2 rounded-pill bg-mist pr-3 pl-1">
            <PersonAvatar name={person.name} avatarUrl={person.avatarUrl} size={24} />
            <span className="truncate text-body font-medium text-primary">{person.name}</span>
          </li>
        ))}
        {named.length < people.length && (
          <li className="text-body text-secondary">{t("andMore", { n: people.length - named.length })}</li>
        )}
      </ul>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-card border border-divider px-[18px] py-4">
          <h3 className="flex items-center gap-2 text-body font-semibold text-primary">
            <Icon icon={Delete02Icon} className="size-[18px] text-accent-text" />
            {t("erasedTitle")}
          </h3>
          <ul className="mt-2.5 flex flex-col gap-1.5">
            {GOES.map((one) => <li key={one}>{t(`goes.${one}`)}</li>)}
          </ul>
        </div>
        <div className="rounded-card border border-divider px-[18px] py-4">
          <h3 className="flex items-center gap-2 text-body font-semibold text-primary">
            <Icon icon={UserRemove01Icon} className="size-[18px] text-secondary" />
            {t("keptTitle")}
          </h3>
          <ul className="mt-2.5 flex flex-col gap-1.5">
            {STAYS.map((one) => <li key={one}>{t(`stays.${one}`)}</li>)}
          </ul>
        </div>
      </div>
      <p className="text-hint text-tertiary">{t("confirmTrash")} {t("confirmWhy")}</p>
    </div>
  );
};
