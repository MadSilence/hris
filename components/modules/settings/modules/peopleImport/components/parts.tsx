"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Alert02Icon, ArrowLeft01Icon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import type { PeopleImportDTO } from "@/api/modules/peopleImport/dto";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { SettingsSection, SettingsSheet } from "@/components/ui/SettingsSheet";
import { cn } from "@/lib/cn";

/** The import's sheet with one section: its icon and name on the left, what there is on the right, buttons at the foot. */
export const ImportSheet: React.FC<{
  icon: IconSvgElement;
  title: string;
  hint?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}> = ({ icon, title, hint, footer, children }) => (
  <SettingsSheet className="max-w-[1000px]">
    <SettingsSection icon={icon} title={title}>
      {hint && <p className="text-label font-normal text-secondary">{hint}</p>}
      {children}
    </SettingsSection>
    {footer && <SheetFooter>{footer}</SheetFooter>}
  </SettingsSheet>
);

export const SheetFooter: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-divider px-[34px] py-[18px]">{children}</div>
);

export const bold = (words: React.ReactNode) => <b className="font-semibold">{words}</b>;

/** One thing the files hold, or one thing wrong with them. */
export const FoundRow: React.FC<{ wrong?: boolean; action?: React.ReactNode; children: React.ReactNode }> = ({ wrong, action, children }) => (
  <li className="flex min-h-[47px] items-center gap-3 border-b border-divider py-3 last:border-b-0">
    <Icon
      icon={wrong ? Alert02Icon : CheckmarkCircle02Icon}
      size="md"
      className={cn("shrink-0", wrong ? "text-status-pending-text" : "text-status-approved-text")}
    />
    <span className={cn("min-w-0 flex-1 text-record", wrong ? "text-status-pending-text" : "text-primary")}>{children}</span>
    {action}
  </li>
);

/** The head of a table opened from what was found: the way back, what it is, and what can be done here. */
export const TableHero: React.FC<{
  /** A mark in place of the way back: something is wrong here. */
  wrong?: boolean;
  onBack: () => void;
  title: string;
  about: React.ReactNode;
  action?: React.ReactNode;
}> = ({ wrong, onBack, title, about, action }) => {
  const t = useTranslations("common");
  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-divider px-[34px] py-6">
      {wrong ? (
        <span className="flex size-12 shrink-0 items-center justify-center rounded-card bg-status-declined-bg text-danger-text">
          <Icon icon={Alert02Icon} size="lg" />
        </span>
      ) : (
        <button
          type="button"
          onClick={onBack}
          aria-label={t("actions.back")}
          className="flex size-9 shrink-0 items-center justify-center rounded-pill border border-divider bg-card text-primary outline-none hover:bg-mist focus-visible:shadow-focus"
        >
          <Icon icon={ArrowLeft01Icon} size="sm" />
        </button>
      )}
      <div className="min-w-0 flex-1">
        <h2 className="text-section-title text-primary">{title}</h2>
        <p className="text-body text-secondary">{about}</p>
      </div>
      {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
    </div>
  );
};

/** "9 departments and 4 teams", or the one of them a structure file has. */
export const StructureCount: React.FC<{ summary: PeopleImportDTO["summary"] }> = ({ summary: { departments = 0, teams = 0 } }) => {
  const t = useTranslations("peopleImport");
  if (departments > 0 && teams > 0) return t.rich("found.structure", { departments, teams, b: bold });
  return teams > 0 ? t.rich("found.teams", { count: teams, b: bold }) : t.rich("found.departments", { count: departments, b: bold });
};
