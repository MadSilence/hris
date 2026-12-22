"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { useSettingsTracks } from "@/components/modules/settings/shared/SettingsSheet";
import { HighlightedLabel } from "@/components/ui/Combobox";
import { cn } from "@/lib/cn";
import type { JobLevel } from "@/models/job";
import { JOB_CATALOG_HREF, type RoleRow } from "./catalogRows";

export const MATRIX_ROW = "relative grid min-h-[52px] items-center gap-x-4 border-t border-divider px-[34px] text-body text-primary";

/** A level the role is not open at: a dot, and for somebody who may change the role the button that opens it. */
export const LevelDot: React.FC<{ label: string; picked?: boolean; busy?: boolean; onClick?: () => void }> = ({ label, picked, busy, onClick }) => {
  const dot = (
    <span
      aria-hidden
      className={cn("size-1.5 rounded-pill bg-divider", picked && "size-2.5 bg-accent", onClick && !picked && "group-hover/dot:size-2.5 group-hover/dot:bg-accent")}
    />
  );
  if (!onClick) return <span className="mx-auto flex h-7 w-10 items-center justify-center">{dot}</span>;
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={picked}
      aria-busy={busy || undefined}
      disabled={busy}
      // The name being typed beside it keeps the focus.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={cn(
        "group/dot relative z-1 mx-auto flex h-7 w-10 items-center justify-center rounded-control outline-none hover:bg-accent-subtle focus-visible:shadow-focus",
        busy && "opacity-50",
      )}
    >
      {dot}
    </button>
  );
};

/** A role: how many people are on each level it is open at, a dot on the others. */
export const MatrixRow: React.FC<{
  role: RoleRow;
  levels: JobLevel[];
  query: string;
  /** Just added in the row under it. */
  fresh?: boolean;
  /** The reader may open the role's page. */
  linked: boolean;
  onOpenLevel?: (levelId: string) => void;
  busyLevel: string | null;
}> = ({ role, levels, query, fresh, linked, onOpenLevel, busyLevel }) => {
  const t = useTranslations("structure.jobCatalog.list");
  const name = <HighlightedLabel text={role.name} query={query} />;
  return (
    <div
      role="row"
      style={{ gridTemplateColumns: useSettingsTracks() }}
      className={cn(MATRIX_ROW, fresh && "bg-accent-subtle", linked && "hover:bg-accent-subtle")}
    >
      <span role="rowheader" className="min-w-0 truncate text-record font-medium">
        {linked ? (
          <Link
            href={`${JOB_CATALOG_HREF}/${role.id}`}
            className="text-primary no-underline outline-none after:absolute after:inset-0 focus-visible:after:shadow-focus"
          >
            {name}
          </Link>
        ) : name}
      </span>
      {levels.map((level) => {
        const people = role.byLevel.get(level.id);
        return (
          <span role="cell" key={level.id} className="text-center">
            {people === undefined ? (
              <LevelDot
                label={t("openLevel", { level: level.name, role: role.name })}
                busy={busyLevel === level.id}
                onClick={onOpenLevel && (() => onOpenLevel(level.id))}
              />
            ) : (
              <span className="mx-auto flex h-7 w-10 items-center justify-center rounded-control bg-accent-subtle text-label font-semibold text-accent-text tabular-nums">
                <span aria-hidden>{people}</span>
                <span className="sr-only">{t("onLevel", { level: level.name, count: people })}</span>
              </span>
            )}
          </span>
        );
      })}
      <span role="cell" className="tabular-nums">{role.people}</span>
      <span role="cell" className="flex justify-end">
        {linked && levels.length === 0 && <Icon icon={ArrowRight01Icon} size="sm" className="text-tertiary" />}
      </span>
    </div>
  );
};
