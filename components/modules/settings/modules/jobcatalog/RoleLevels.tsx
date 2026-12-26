"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Add01Icon, Delete02Icon, Layers01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/desact/dropdown-menu";
import { Icon } from "@/components/desact/icon";
import { PeopleFaces } from "@/components/modules/settings/shared/PersonLine";
import { SettingsTableSection } from "@/components/modules/settings/shared/SettingsSheet";
import type { JobLevel, JobRole, JobRolePosition } from "@/models/job";
import { RemoveLevelDialog } from "./RemoveLevelDialog";

/** Everybody on these positions who is counted there: the number and the list are the same people. */
const peopleHref = (positions: JobRolePosition[]): string =>
  `/organization/people?${new URLSearchParams({
    f: JSON.stringify([
      { field: "sys:job", op: "in", values: positions.map((position) => position.id) },
      { field: "sys:status", op: "eq", value: "ACTIVE" },
    ]),
  }).toString()}`;

/** The levels a role is open at and who is on each. Changes wait for the page's Save. */
export const RoleLevels: React.FC<{
  role: JobRole;
  /** The company's ladder, lowest first. */
  ladder: JobLevel[];
  levelIds: string[];
  /** Absent for a reader. */
  onChange?: (levelIds: string[]) => void;
  seesPeople: boolean;
}> = ({ role, ladder, levelIds, onChange, seesPeople }) => {
  const t = useTranslations("structure.jobCatalog.role");
  const tList = useTranslations("structure.jobCatalog.list");
  const [removing, setRemoving] = React.useState<JobLevel | null>(null);
  const at = (levelId: string | null) => role.positions.find((position) => position.levelId === levelId);
  const open = ladder.filter((level) => levelIds.includes(level.id));
  const missing = ladder.filter((level) => !levelIds.includes(level.id));
  const without = at(null);
  const remove = (level: JobLevel) => {
    onChange?.(levelIds.filter((id) => id !== level.id));
    setRemoving(null);
  };

  const people = (position: JobRolePosition) => (
    <>
      <PeopleFaces people={position.faces} count={position.people} />
      {tList("peopleCount", { count: position.people })}
    </>
  );
  const row = (key: string, name: string, hint: string, position: JobRolePosition | undefined, level?: JobLevel) => (
    <li key={key} className="group grid min-h-[60px] grid-cols-[minmax(0,300px)_minmax(0,1fr)_32px] items-center gap-4 border-t border-divider px-[34px] first:border-t-0">
      <span className="min-w-0">
        <span className="block truncate text-body font-semibold text-primary">{name}</span>
        <span className="block truncate text-hint font-normal text-secondary">{hint}</span>
      </span>
      {position ? (
        seesPeople && position.people > 0 ? (
          <Link
            href={peopleHref([position])}
            className="flex items-center gap-4 justify-self-start rounded-control text-body font-medium text-primary no-underline outline-none transition-colors duration-(--duration-hover) hover:text-accent-text focus-visible:shadow-focus"
          >
            {people(position)}
          </Link>
        ) : (
          <span className="flex items-center gap-4 text-body font-medium text-primary">{people(position)}</span>
        )
      ) : (
        <span className="text-label font-normal text-tertiary">{t("notSaved")}</span>
      )}
      {level && onChange && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={t("removeLevel", { level: level.name })}
          onClick={() => (position && position.people > 0 ? setRemoving(level) : remove(level))}
          className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 touch:opacity-100"
        >
          <Icon icon={Delete02Icon} size="sm" />
        </Button>
      )}
    </li>
  );

  return (
    <SettingsTableSection
      icon={ladder.length > 0 ? Layers01Icon : UserGroupIcon}
      title={ladder.length > 0 ? t("levels") : t("peopleTitle")}
      action={
        seesPeople && role.people > 0 && (
          <Button asChild variant="secondary" size="sm">
            <Link href={peopleHref(role.positions)}>
              <Icon icon={UserGroupIcon} size="sm" className="text-accent-text" />
              {t("openInPeople")}
            </Link>
          </Button>
        )
      }
    >
      <ul className="pb-1">
        {/* A company without levels has this one row for the whole role, filled or not. */}
        {without && (without.people > 0 || ladder.length === 0) &&
          row(without.id, ladder.length > 0 ? t("noLevel") : role.name, ladder.length > 0 ? role.name : (role.familyName ?? ""), without)}
        {open.map((level) =>
          row(level.id, level.name, t("position", { role: role.name, level: level.name }), at(level.id), level))}
      </ul>
      {onChange && missing.length > 0 && (
        <div className="flex min-h-[60px] items-center border-t border-divider px-[34px]">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="link">
                <Icon icon={Add01Icon} size="sm" />
                {t("addLevel")}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-[220px]">
              {missing.map((level) => (
                <DropdownMenuItem key={level.id} onSelect={() => onChange([...levelIds, level.id])}>
                  {level.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
      {removing && (
        <RemoveLevelDialog
          level={{ name: removing.name, people: at(removing.id)?.people ?? 0 }}
          onRemove={() => remove(removing)}
          onClose={() => setRemoving(null)}
        />
      )}
    </SettingsTableSection>
  );
};
