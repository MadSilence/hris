"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { SettingsCell, SettingsRow, type SettingsColumn } from "@/components/ui/SettingsSheet";
import { useShortDates } from "@/lib/date";
import type { ArchivedStamp } from "@/models/archive";

export type ArchivedItem = ArchivedStamp & {
  id: string;
  name: string;
  /** Under the name. */
  about?: string;
  /** Its page, where it has one. */
  href?: string;
  /** Absent for a reader who may not bring it back. */
  onUnarchive?: () => void;
};

/** The columns a settings list has while it shows only what is archived. `extra`: the one that tells namesakes apart. */
export const useArchivedColumns = () => {
  const t = useTranslations("structure.shared.archived");
  return (name: string, extra?: string): SettingsColumn[] => [
    { label: name, width: "minmax(0,1.6fr)" },
    ...(extra ? [{ label: extra, width: "minmax(0,1fr)" }] : []),
    { label: t("byColumn"), width: "minmax(0,1.2fr)" },
    { label: t("undated"), width: "120px" },
  ];
};

export const ARCHIVED_END_WIDTH = "96px";

/** One archived item in place in its list, with Unarchive at the end. `children`: the cell of the extra column. */
export const ArchivedRow: React.FC<{
  item: ArchivedItem;
  /** One of them is on its way back. */
  busy?: boolean;
  /** In place of the name, for something with no page of its own. */
  lead?: React.ReactNode;
  /** What else can be done with it. */
  more?: React.ReactNode;
  children?: React.ReactNode;
}> = ({ item, busy, lead, more, children }) => {
  const t = useTranslations("structure.shared");
  const dates = useShortDates();
  return (
    <SettingsRow
      row={item.id}
      href={item.href}
      title={item.name}
      about={item.about}
      end={
        <span className="flex items-center gap-1">
          {item.onUnarchive && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={busy}
              aria-label={t("archived.unarchiveNamed", { name: item.name })}
              onClick={item.onUnarchive}
            >
              {t("unarchive")}
            </Button>
          )}
          {more}
        </span>
      }
    >
      {!item.href && (
        <SettingsCell>{lead ?? <span title={item.name} className="text-record font-semibold">{item.name}</span>}</SettingsCell>
      )}
      {children}
      <SettingsCell>
        {item.archivedByName && (
          <span className="flex min-w-0 items-center gap-2">
            <PersonAvatar name={item.archivedByName} size={24} />
            <span className="truncate">{item.archivedByName}</span>
          </span>
        )}
      </SettingsCell>
      <SettingsCell>{item.archivedAt ? dates.date(item.archivedAt) : ""}</SettingsCell>
    </SettingsRow>
  );
};
