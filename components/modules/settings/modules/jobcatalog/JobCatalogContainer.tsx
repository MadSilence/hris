"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Download01Icon, Folder01Icon, Layers01Icon } from "@hugeicons/core-free-icons";
import { useAccess } from "@/components/auth/useAccess";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { EmptyState } from "@/components/feedback/EmptyState";
import { useUnarchiveWithUndo } from "@/components/modules/archive";
import { useArchivedView } from "@/components/utils/useViewInAddress";
import { ArchivedRow, useArchivedColumns } from "@/components/modules/settings/shared/ArchivedItems";
import { ArchivedToggle } from "@/components/ui/ArchivedToggle";
import { ExportDataModal, triggerExportDownload } from "@/components/ui/ExportDataModal";
import { SettingsCell, SettingsList, SettingsLoadError, SettingsPage, SettingsSheetSkeleton } from "@/components/ui/SettingsSheet";
import { showError } from "@/lib/errors/errorToast";
import { canAccess } from "@/models/access";
import type { JobFamilyRestoreImpact } from "@/models/job";
import { AddFamilyRow } from "./AddFamilyRow";
import { AddRoleRow } from "./AddRoleRow";
import { archivedInCatalog, familyRows, JOB_CATALOG_HREF, levelsInUse, type RoleRow, withBack } from "./catalogRows";
import { FamilyActions } from "./FamilyActions";
import { FamilyRow } from "./FamilyRow";
import { useJobFamilies, useJobLevelLadder, useOpenJobRoleLevel, useRefreshCatalog } from "./hooks/useJobCatalog";
import { LevelsDialog } from "./LevelsDialog";
import { MatrixRow } from "./MatrixRow";
import { StartLevels } from "./StartLevels";

/** The roles added in this go stay last, in the order they were typed, until the row is closed. */
const freshLast = (roles: RoleRow[], fresh: readonly string[]): RoleRow[] => [
  ...roles.filter((role) => !fresh.includes(role.id)),
  ...fresh.flatMap((id) => roles.filter((role) => role.id === id)),
];

/** Settings › Job catalog: families, their roles and the levels each is open at. */
export default function JobCatalogContainer() {
  const t = useTranslations("structure.jobCatalog");
  const tCommon = useTranslations("common");
  const { access } = useAccess();
  const may = (resource: "JOBS.FAMILY" | "JOBS.TITLE" | "JOBS.LEVEL", action: "VIEW" | "EDIT" | "MANAGE") =>
    canAccess({ access, resource, action });
  const editsFamilies = may("JOBS.FAMILY", "EDIT");
  const editsRoles = may("JOBS.TITLE", "EDIT");
  const editsLevels = may("JOBS.LEVEL", "EDIT");
  const seesLevels = may("JOBS.LEVEL", "VIEW");
  const opensRoles = may("JOBS.TITLE", "VIEW");

  const families = useJobFamilies();
  const ladder = useJobLevelLadder(seesLevels);
  const openLevel = useOpenJobRoleLevel();
  const [query, setQuery] = React.useState("");
  const [showingArchived, setShowingArchived] = useArchivedView();
  const archivedColumns = useArchivedColumns();
  const refresh = useRefreshCatalog();
  const unarchiveRole = useUnarchiveWithUndo({ kind: "JOB_ROLE_UNARCHIVE", resource: "job-roles", invalidate: refresh });
  const unarchiveFamily = useUnarchiveWithUndo<JobFamilyRestoreImpact, { restoreJobIds: string[] }>({
    kind: "JOB_FAMILY_UNARCHIVE",
    resource: "job-family",
    invalidate: refresh,
    // Its archive took them along, so they come back with it; one archived before it stays.
    body: (impact) => ({ restoreJobIds: impact.archivedJobs.filter((job) => job.archivedWithFamily).map((job) => job.id) }),
  });
  const [folded, setFolded] = React.useState<ReadonlySet<string>>(new Set());
  const [addingFamily, setAddingFamily] = React.useState(false);
  const [addingTo, setAddingTo] = React.useState<string | null>(null);
  const [fresh, setFresh] = React.useState<readonly string[]>([]);
  const [editingLevels, setEditingLevels] = React.useState(false);
  const [exporting, setExporting] = React.useState(false);

  const failed = families.isError && !families.data ? families : ladder.isError && !ladder.data ? ladder : null;
  if (failed) {
    return <SettingsLoadError error={failed.error} onRetry={() => { void families.refetch(); if (seesLevels) void ladder.refetch(); }} />;
  }

  const loading = families.data === undefined || (seesLevels && ladder.data === undefined);
  const all = withBack(families.data ?? [], { families: unarchiveFamily.back, roles: unarchiveRole.back });
  const levels = ladder.data?.levels ?? levelsInUse(all);
  const atStart = !loading && editsLevels && all.length === 0 && levels.length === 0 && !ladder.data?.unused && !addingFamily;

  const startFamily = () => {
    setShowingArchived(false);
    setQuery("");
    setAddingTo(null);
    setFolded(new Set(all.map((family) => family.id)));
    setAddingFamily(true);
  };
  const startRole = (familyId: string | null) => {
    setFresh([]);
    setAddingTo(familyId);
  };

  if (atStart) {
    return (
      <SettingsPage title={t("page.title")}>
        <StartLevels version={ladder.data?.version} onSaved={() => editsFamilies && setAddingFamily(true)} />
      </SettingsPage>
    );
  }
  if (loading) {
    return <SettingsPage title={t("page.title")}><SettingsSheetSkeleton sections={[2, 2]} /></SettingsPage>;
  }

  const words = query.trim();
  const rows = familyRows(all, words);
  const live = all.filter((family) => !family.archived);
  const gone = archivedInCatalog(all);
  const goneFound = gone.filter(({ family, role }) => [role?.name, family.name].some((name) => name?.toLowerCase().includes(words.toLowerCase())));
  const unarchiving = unarchiveRole.busy || unarchiveFamily.busy;
  const nothingYet = live.length === 0 && !addingFamily;
  const add = editsFamilies && <Button type="button" glyph="add" onClick={startFamily}>{t("page.addFamily")}</Button>;
  const toggle = (id: string) => {
    const next = new Set(folded);
    if (!next.delete(id)) next.add(id);
    setFolded(next);
  };

  return (
    <SettingsPage
      title={t("page.title")}
      action={
        <>
          {editsFamilies && all.length > 0 && (
            <Button type="button" size="icon" variant="secondary" aria-label={t("export.title")} onClick={() => setExporting(true)}>
              <Icon icon={Download01Icon} size="sm" />
            </Button>
          )}
          {!nothingYet && add}
        </>
      }
    >
      <SettingsList
        wide={levels.length > 0}
        minWidth={levels.length > 0 && !showingArchived ? 422 + 96 * levels.length : undefined}
        find={t("list.find")}
        query={query}
        onQuery={setQuery}
        tools={
          <>
            <ArchivedToggle count={gone.length} showingArchived={showingArchived} onChange={setShowingArchived} />
            {editsLevels && !showingArchived && (
              <Button type="button" size="sm" variant="secondary" onClick={() => setEditingLevels(true)}>
                <Icon icon={Layers01Icon} size="sm" className="text-tertiary" />
                {levels.length > 0 ? t("list.editLevels") : t("list.addLevels")}
              </Button>
            )}
          </>
        }
        endWidth={showingArchived ? "132px" : undefined}
        columns={showingArchived ? archivedColumns(t("list.role"), t("list.family")) : [
          { label: t("list.role"), width: "minmax(220px,1fr)" },
          ...levels.map((level) => ({ label: level.name, width: "80px", center: true })),
          { label: t("list.people"), width: "70px" },
        ]}
        view={[...folded].join()}
        nothingFound={words !== "" && (showingArchived ? goneFound : rows).length === 0}
        nothingHint={t("list.nothingHint")}
        empty={
          nothingYet && !showingArchived && (
            <div className="border-t border-divider py-12">
              <EmptyState scene="team-and-org" title={t(gone.length > 0 ? "list.allArchivedTitle" : "list.emptyTitle")} description={gone.length > 0 ? tCommon("emptyState.allArchived") : t("list.emptyText")} action={add} />
            </div>
          )
        }
      >
        {showingArchived ? goneFound.map(({ family, role, roles, ...stamp }) => role ? (
          <ArchivedRow
            key={role.id}
            item={{
              ...stamp,
              ...role,
              href: opensRoles ? `${JOB_CATALOG_HREF}/${role.id}` : undefined,
              onUnarchive: editsRoles ? () => void unarchiveRole.start(role) : undefined,
            }}
            busy={unarchiving}
          >
            <SettingsCell>{family.name}</SettingsCell>
          </ArchivedRow>
        ) : (
          <ArchivedRow
            key={family.id}
            item={{ ...stamp, id: family.id, name: family.name, onUnarchive: editsFamilies ? () => void unarchiveFamily.start(family) : undefined }}
            busy={unarchiving}
            lead={
              <span className="flex min-w-0 items-center gap-2.5">
                <Icon icon={Folder01Icon} size="sm" className="size-[18px] shrink-0 text-accent-text" />
                <span title={family.name} className="truncate text-record font-semibold">{family.name}</span>
                <span className="shrink-0 text-label font-normal text-secondary">{t("list.roles", { count: roles })}</span>
              </span>
            }
            more={<FamilyActions family={family} />}
          >
            <SettingsCell><span className="text-tertiary">—</span></SettingsCell>
          </ArchivedRow>
        )) : rows.map(({ family, roles, people }) => {
          const open = words !== "" || !folded.has(family.id);
          const adding = addingTo === family.id;
          return (
            <React.Fragment key={family.id}>
              <FamilyRow
                family={family}
                roles={roles.length}
                people={people}
                open={open}
                onToggle={words === "" ? () => toggle(family.id) : undefined}
              />
              {open && (adding ? freshLast(roles, fresh) : roles).map((role) => (
                <MatrixRow
                  key={role.id}
                  role={role}
                  levels={levels}
                  query={words}
                  fresh={adding && fresh.includes(role.id)}
                  linked={opensRoles}
                  onOpenLevel={
                    editsRoles
                      ? (levelId) => void openLevel.mutateAsync({ id: role.id, levelId }).catch(showError)
                      : undefined
                  }
                  busyLevel={openLevel.isPending && openLevel.variables.id === role.id ? openLevel.variables.levelId : null}
                />
              ))}
              {open && editsRoles && words === "" && (
                <AddRoleRow
                  family={family}
                  levels={levels}
                  adding={adding}
                  onStart={() => startRole(family.id)}
                  onAdded={(id) => setFresh((before) => [...before, id])}
                  onClose={() => startRole(null)}
                />
              )}
            </React.Fragment>
          );
        })}
        {addingFamily && !showingArchived && (
          <AddFamilyRow
            onClose={() => setAddingFamily(false)}
            onAdded={(id) => {
              setAddingFamily(false);
              if (editsRoles) startRole(id);
            }}
          />
        )}
      </SettingsList>

      {editingLevels && <LevelsDialog levels={levels} version={ladder.data?.version} onClose={() => setEditingLevels(false)} />}
      <ExportDataModal
        isOpen={exporting}
        title={t("export.title")}
        description={t("export.description")}
        includedText={t("export.included")}
        onCancelAction={() => setExporting(false)}
        onConfirmAction={async ({ format }) => {
          try {
            await triggerExportDownload("/api/job-family/export", format);
            setExporting(false);
          } catch {
            // Said by the download itself; the window stays open to try again.
          }
        }}
      />
    </SettingsPage>
  );
}
