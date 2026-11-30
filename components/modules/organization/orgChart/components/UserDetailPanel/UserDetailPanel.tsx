"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { LinkSquare02Icon, Mail01Icon, SidebarRightIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { cn } from "@/lib/cn";
import type { OrgChartUser } from "@/models/orgChart/OrgChartUser";
import { Button } from "@/components/desact/button";
import { UserPickerField } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";

type Props = {
  user: OrgChartUser;
  manager: OrgChartUser | null;
  reports: OrgChartUser[];
  onSelect: (id: string) => void;
  onCollapse: () => void;
  /** Whether the viewer may change reporting lines — the same right the drag asks for. */
  canEditManager?: boolean;
  isSavingManager?: boolean;
  /** A new manager, or null to make the person a top of the organisation. */
  onChangeManager?: (managerId: string | null) => void;
  /**
   * Puts the picked person between this one and their manager: the picked person takes this one's
   * place, and this one reports to them. One call — the server moves both lines together.
   */
  onInsertManagerAbove?: (managerId: string) => void;
};

function fullName(u: OrgChartUser): string {
  return `${u.firstName ?? ""} ${u.lastName ?? ""}`.trim() || u.email;
}

function initials(u: OrgChartUser): string {
  const a = (u.firstName ?? "").trim();
  const b = (u.lastName ?? "").trim();
  const fromParts = (a ? a[0] : "") + (b ? b[0] : "");
  if (fromParts) return fromParts.toUpperCase();
  return (u.email ?? "?").slice(0, 2).toUpperCase();
}

function PersonRow({ user, onSelect }: { user: OrgChartUser; onSelect: (id: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(user.id)}
      className="flex w-full items-center gap-2 rounded-control px-1.5 py-1 text-left transition-colors hover:bg-subtle"
    >
      <Avatar className="h-6 w-6 flex-none">
        {user.avatarUrl ? <AvatarImage src={user.avatarUrl} alt="" /> : null}
        <AvatarFallback name={[user.firstName, user.lastName].filter(Boolean).join(" ") || user.email}>{initials(user)}</AvatarFallback>
      </Avatar>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-body font-medium text-primary">{fullName(user)}</span>
        {user.jobName ? (
          <span className="block truncate text-hint text-tertiary">{user.jobName}</span>
        ) : null}
      </span>
    </button>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mb-2 text-hint font-semibold text-tertiary">{children}</h3>
  );
}

export function UserDetailPanel({
  user,
  manager,
  reports,
  onSelect,
  onCollapse,
  canEditManager = false,
  isSavingManager = false,
  onChangeManager,
  onInsertManagerAbove,
}: Props) {
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  const [insertingAbove, setInsertingAbove] = useState(false);
  const isActive = user.status === "ACTIVE";
  const name = fullName(user);
  const orgRows: { label: string; value: string }[] = [];
  if (user.department) orgRows.push({ label: t("orgChart.panel.department"), value: user.department.name });
  if (user.office) orgRows.push({ label: t("orgChart.panel.office"), value: user.office.name });
  if (user.legalEntity) orgRows.push({ label: t("orgChart.panel.legalEntity"), value: user.legalEntity.name });

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Header */}
      <div className="flex flex-none items-start gap-3 border-b border-divider p-5">
        <Avatar className="h-12 w-12 flex-none">
          {user.avatarUrl ? <AvatarImage src={user.avatarUrl} alt={name} /> : null}
          <AvatarFallback name={[user.firstName, user.lastName].filter(Boolean).join(" ") || user.email}>{initials(user)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-body font-semibold text-primary">{name}</h2>
          <p className="truncate text-body text-tertiary">{user.jobName}</p>
          {/* Status is a field like any other: a caller who may not see it gets none, and "Suspended"
              would be a claim about somebody the API said nothing about. */}
          {user.status ? (
            <span
              className={cn(
                "mt-1.5 inline-flex items-center gap-1 rounded-pill px-1.5 py-0.5 text-hint font-medium leading-none",
                isActive ? "bg-status-approved-bg text-status-approved-text" : "bg-mist text-tertiary",
              )}
            >
              <span className={cn("h-1.5 w-1.5 rounded-pill", isActive ? "bg-status-approved-fill" : "bg-strong")} />
              {isActive ? t("orgChart.status.active") : t("orgChart.status.suspended")}
            </span>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onCollapse}
          aria-label={t("orgChart.panel.hide")}
          title={t("orgChart.panel.hide")}
          className="flex h-8 w-8 flex-none items-center justify-center rounded-control text-tertiary hover:bg-mist hover:text-secondary"
        >
          <Icon icon={SidebarRightIcon} size="sm" />
        </button>
      </div>

      {/* Body */}
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
        {/* Contacts */}
        <div>
          <SectionTitle>{t("orgChart.panel.contacts")}</SectionTitle>
          {user.email ? (
            <a
              href={`mailto:${user.email}`}
              className="flex items-center gap-2 text-body text-secondary no-underline hover:text-primary"
            >
              <Icon icon={Mail01Icon} size="sm" className="flex-none text-tertiary" />
              <span className="truncate">{user.email}</span>
            </a>
          ) : null}
          <Link
            href={`/organization/people/${user.id}/personal`}
            className="mt-2 inline-flex items-center gap-1.5 rounded-control border border-divider px-2.5 py-1.5 text-body text-secondary no-underline transition-colors hover:bg-subtle"
          >
            <Icon icon={LinkSquare02Icon} size="sm" />
            {t("orgChart.panel.openProfile")}
          </Link>
        </div>

        {/* Reporting */}
        <div>
          <SectionTitle>{t("orgChart.panel.manager")}</SectionTitle>
          {manager ? (
            <PersonRow user={manager} onSelect={onSelect} />
          ) : (
            <p className="px-1.5 text-body text-tertiary">{t("orgChart.panel.topOfOrganisation")}</p>
          )}
          {/* The drag is the fast way; this is the way that does not need the other person on screen.
              Both write the profile's own manager field, so the rules (no cycles, not oneself) are the
              server's, and a refusal arrives as a card. */}
          {canEditManager && onChangeManager ? (
            <div className="mt-2 space-y-2 px-1.5">
              <UserPickerField
                value={null}
                onChange={(picked) => {
                  if (picked && picked.id !== user.id) onChangeManager(picked.id);
                }}
                placeholder={manager ? t("orgChart.panel.changeManager") : t("orgChart.panel.setManager")}
                allowClear={false}
                disabled={isSavingManager}
              />
              {manager ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={isSavingManager}
                  onClick={() => onChangeManager(null)}
                >
                  {t("orgChart.panel.removeManager")}
                </Button>
              ) : null}
            </div>
          ) : null}
          {/* Inserting a level is the one reporting change a drag cannot express: two people move at
              once. It is its own action rather than two picks, so the server can do both or neither. */}
          {canEditManager && onInsertManagerAbove ? (
            <div className="mt-2 space-y-2 px-1.5">
              {insertingAbove ? (
                <>
                  <p className="text-hint text-tertiary">
                    {manager
                      ? t("orgChart.panel.insertAboveUnder", { name, manager: fullName(manager) })
                      : t("orgChart.panel.insertAboveTop", { name })}
                  </p>
                  <UserPickerField
                    value={null}
                    onChange={(picked) => {
                      if (!picked || picked.id === user.id) return;
                      setInsertingAbove(false);
                      onInsertManagerAbove(picked.id);
                    }}
                    allowClear={false}
                    disabled={isSavingManager}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={isSavingManager}
                    onClick={() => setInsertingAbove(false)}
                  >
                    {tCommon("actions.cancel")}
                  </Button>
                </>
              ) : (
                <Button glyph="add"
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={isSavingManager}
                  onClick={() => setInsertingAbove(true)}
                >
                  {t("orgChart.panel.addManagerAbove")}
                </Button>
              )}
            </div>
          ) : null}
        </div>

        <div>
          <SectionTitle>{t("orgChart.panel.directReports", { count: reports.length })}</SectionTitle>
          {reports.length > 0 ? (
            <div className="flex flex-col">
              {reports.map((r) => (
                <PersonRow key={r.id} user={r} onSelect={onSelect} />
              ))}
            </div>
          ) : (
            <p className="px-1.5 text-body text-tertiary">{t("orgChart.panel.noDirectReports")}</p>
          )}
        </div>

        {/* Organization */}
        {(orgRows.length > 0 || user.teams.length > 0) && (
          <div>
            <SectionTitle>{t("orgChart.panel.organization")}</SectionTitle>
            <div className="space-y-2">
              {orgRows.map((row) => (
                <div key={row.label} className="flex items-baseline justify-between gap-3 text-body">
                  <span className="text-tertiary">{row.label}</span>
                  <span className="truncate text-right text-primary">{row.value}</span>
                </div>
              ))}
              {user.teams.length > 0 && (
                <div className="text-body">
                  <span className="text-tertiary">{t("orgChart.panel.teams")}</span>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {user.teams.map((team) => (
                      <span
                        key={team.id}
                        className="rounded-tag border border-divider bg-subtle px-1.5 py-0.5 text-hint leading-none text-secondary"
                      >
                        {team.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
