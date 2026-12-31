"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { BankIcon, Download01Icon, Location01Icon } from "@hugeicons/core-free-icons";
import { useAccess } from "@/components/auth/useAccess";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ListEmptyState } from "@/components/feedback/ListEmptyState";
import { useUnarchiveWithUndo } from "@/components/modules/archive";
import { useArchivedView } from "@/components/utils/useViewInAddress";
import { useLegalEntity } from "@/components/modules/settings/modules/legalEntity/hooks/useLegalEntity";
import { useOffice } from "@/components/modules/settings/modules/office/hooks/useOffice";
import { ARCHIVED_END_WIDTH, ArchivedRow, useArchivedColumns } from "@/components/modules/settings/shared/ArchivedItems";
import { ArchivedToggle } from "@/components/ui/ArchivedToggle";
import { ExportDataModal, triggerExportDownload } from "@/components/ui/ExportDataModal";
import {
  SettingsCell,
  SettingsList,
  SettingsLoadError,
  SettingsPage,
  SettingsRow,
  SettingsTabs,
  type SettingsColumn,
} from "@/components/ui/SettingsSheet";
import { useRefreshUnits } from "@/components/modules/settings/shared/unitLifecycle";
import { useDisplayLanguage } from "@/lib/date";
import { reportError } from "@/lib/monitoring/reportError";
import { canAccess } from "@/models/access";
import { countryName } from "@/models/attribute/managedCatalogs";
import type { Place } from "@/models/place";
import { maySee, PLACES, type PlaceKind } from "./places";

type Props<T extends Place> = {
  kind: PlaceKind;
  /** In the order the server gave them; undefined while they load. */
  rows: T[] | undefined;
  error: unknown;
  onRetry: () => void;
  columns: SettingsColumn[];
  cells: (row: T) => React.ReactNode;
  /** After a name. */
  mark?: (row: T) => React.ReactNode;
  /** What the search looks through, besides the name. */
  searched: (row: T) => (string | null | undefined)[];
  onAdd: () => void;
  children?: React.ReactNode;
};

/** Settings › Offices and legal entities: one of the two lists, with the other a tab away. */
export function PlacesList<T extends Place>({
  kind, rows, error, onRetry, columns, cells, mark, searched, onAdd, children,
}: Props<T>) {
  const t = useTranslations("structure");
  const tCommon = useTranslations("common");
  const { access } = useAccess();
  const place = PLACES[kind];
  const canEdit = canAccess({ access, resource: place.resource, action: "EDIT" });
  const offices = useOffice(maySee(access, "offices"));
  const entities = useLegalEntity(maySee(access, "legalEntities"));
  const [query, setQuery] = React.useState("");
  const [exporting, setExporting] = React.useState(false);
  const language = useDisplayLanguage();
  const archivedColumns = useArchivedColumns();
  const [showingArchived, setShowingArchived] = useArchivedView();
  const refresh = useRefreshUnits(place.api);
  const unarchive = useUnarchiveWithUndo({ kind: place.unarchive, resource: place.api, invalidate: () => refresh() });

  if (error && !rows) return <SettingsLoadError error={error} onRetry={onRetry} />;

  const isArchived = (one: Place) => one.archived && !unarchive.back.has(one.id);
  const live = (list: Place[] | undefined) => list?.filter((one) => !isArchived(one)).length;
  const tabs = [
    { id: "offices", label: t("offices.page.title"), icon: Location01Icon, count: live(offices.data) },
    { id: "legalEntities", label: t("legalEntities.page.title"), icon: BankIcon, count: live(entities.data) },
  ]
    .filter((tab) => maySee(access, tab.id as PlaceKind))
    .map((tab) => ({ ...tab, href: PLACES[tab.id as PlaceKind].href }));

  const shown = (rows ?? []).filter((row) => isArchived(row) === showingArchived);
  const words = query.trim().toLowerCase();
  const found = shown.filter((row) =>
    [row.name, ...searched(row)].some((value) => value?.toLowerCase().includes(words)),
  );
  const gone = (rows ?? []).filter(isArchived);
  const add = canEdit && (
    <Button type="button" glyph="add" onClick={onAdd}>{t(`${kind}.list.add`)}</Button>
  );
  // With nothing archived either there is nothing to search: the page is only its invitation.
  const nothingYet = rows !== undefined && rows.length === 0;

  return (
    <SettingsPage
      title={t("places.title")}
      tabs={<SettingsTabs label={t("places.title")} tabs={tabs} current={kind} />}
      action={
        <>
          {canEdit && !nothingYet && (
            <Button type="button" size="icon" variant="secondary" aria-label={t(`${kind}.list.export`)} onClick={() => setExporting(true)}>
              <Icon icon={Download01Icon} size="sm" />
            </Button>
          )}
          {add}
        </>
      }
    >
      {nothingYet ? (
        <ListEmptyState
          scene="office"
          title={t(`${kind}.list.emptyTitle`)}
          description={t(`${kind}.list.emptyDescription`)}
        />
      ) : (
        <SettingsList
          find={t(`${kind}.list.find`)}
          query={query}
          onQuery={setQuery}
          tools={
            <ArchivedToggle count={rows && gone.length} showingArchived={showingArchived} onChange={setShowingArchived} />
          }
          columns={showingArchived ? archivedColumns(tCommon("fields.name"), t("places.country")) : columns}
          endWidth={showingArchived ? ARCHIVED_END_WIDTH : undefined}
          loading={rows === undefined}
          nothingFound={words !== "" && found.length === 0}
          empty={
            rows !== undefined && shown.length === 0 && !showingArchived && (
              <div className="border-t border-divider py-12">
                <EmptyState scene="office" title={t(`${kind}.list.allArchivedTitle`)} description={tCommon("emptyState.allArchived")} action={add} />
              </div>
            )
          }
        >
          {found.map((row) => showingArchived ? (
            <ArchivedRow
              key={row.id}
              item={{ ...row, href: `${place.href}/${row.id}`, onUnarchive: canEdit ? () => void unarchive.start(row) : undefined }}
              busy={unarchive.busy}
            >
              <SettingsCell>{row.country && countryName(row.country, language)}</SettingsCell>
            </ArchivedRow>
          ) : (
            <SettingsRow
              key={row.id}
              href={`${place.href}/${row.id}`}
              title={row.name}
              mark={mark?.(row)}
            >
              {cells(row)}
            </SettingsRow>
          ))}
        </SettingsList>
      )}
      <ExportDataModal
        isOpen={exporting}
        title={t(`${kind}.list.export`)}
        rowCount={rows?.length ?? 0}
        rowKind={kind}
        description={t(`${kind}.list.exportDescription`)}
        includedText={t(`${kind}.list.exportIncluded`)}
        onCancelAction={() => setExporting(false)}
        onConfirmAction={async ({ format }) => {
          try {
            await triggerExportDownload(`/api/${place.api}/export`, format);
            setExporting(false);
          } catch (failure) {
            reportError(failure, "placesExport");
          }
        }}
      />
      {children}
    </SettingsPage>
  );
}
